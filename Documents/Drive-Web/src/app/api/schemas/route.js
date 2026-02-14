import { NextResponse } from 'next/server';
import { collection, getDocs, limit, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export const dynamic = 'force-dynamic';

/**
 * Get the type of a value
 */
function getValueType(value) {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  if (Array.isArray(value)) return 'array';
  if (value instanceof Date) return 'timestamp';
  if (typeof value === 'object' && value.seconds !== undefined && value.nanoseconds !== undefined) {
    return 'timestamp'; // Firestore Timestamp
  }
  if (typeof value === 'object') return 'object';
  return typeof value;
}

/**
 * Analyze a document and extract its schema
 */
function analyzeDocument(doc) {
  const data = doc.data();
  const schema = {};

  for (const [key, value] of Object.entries(data)) {
    const type = getValueType(value);

    if (type === 'array') {
      const arrayItemTypes = new Set();
      value.forEach(item => {
        arrayItemTypes.add(getValueType(item));
      });
      schema[key] = {
        type: 'array',
        itemTypes: Array.from(arrayItemTypes),
        example: value.length > 0 ? value[0] : null
      };
    } else if (type === 'object') {
      schema[key] = {
        type: 'object',
        properties: analyzeObject(value)
      };
    } else {
      schema[key] = {
        type,
        example: value
      };
    }
  }

  return schema;
}

/**
 * Analyze a nested object
 */
function analyzeObject(obj) {
  const schema = {};

  for (const [key, value] of Object.entries(obj)) {
    const type = getValueType(value);

    if (type === 'array') {
      const arrayItemTypes = new Set();
      value.forEach(item => {
        arrayItemTypes.add(getValueType(item));
      });
      schema[key] = {
        type: 'array',
        itemTypes: Array.from(arrayItemTypes)
      };
    } else if (type === 'object') {
      schema[key] = {
        type: 'object',
        properties: analyzeObject(value)
      };
    } else {
      schema[key] = {
        type
      };
    }
  }

  return schema;
}

/**
 * Merge multiple schemas to create a comprehensive schema
 */
function mergeSchemas(schemas) {
  if (schemas.length === 0) return {};
  if (schemas.length === 1) return schemas[0];

  const merged = {};
  const allKeys = new Set();

  // Collect all unique keys
  schemas.forEach(schema => {
    Object.keys(schema).forEach(key => allKeys.add(key));
  });

  // Merge schemas
  allKeys.forEach(key => {
    const types = new Set();
    let examples = [];

    schemas.forEach(schema => {
      if (schema[key]) {
        types.add(schema[key].type);
        if (schema[key].example !== undefined) {
          examples.push(schema[key].example);
        }
      }
    });

    merged[key] = {
      type: types.size === 1 ? Array.from(types)[0] : Array.from(types),
      example: examples[0],
      required: schemas.every(schema => schema[key] !== undefined)
    };

    // Handle array types
    if (merged[key].type === 'array') {
      const itemTypes = new Set();
      schemas.forEach(schema => {
        if (schema[key]?.itemTypes) {
          schema[key].itemTypes.forEach(type => itemTypes.add(type));
        }
      });
      merged[key].itemTypes = Array.from(itemTypes);
    }

    // Handle object types
    if (merged[key].type === 'object') {
      const objectSchemas = schemas
        .filter(schema => schema[key]?.properties)
        .map(schema => schema[key].properties);
      if (objectSchemas.length > 0) {
        merged[key].properties = mergeSchemas(objectSchemas);
      }
    }
  });

  return merged;
}

/**
 * GET /api/schemas
 * Fetches schemas of all Firestore collections
 */
export async function GET(request) {
  if (!db) {
    return NextResponse.json({ success: false, error: 'Firebase is not initialized' }, { status: 503 });
  }
  try {
    // List of known collections (you can expand this list)
    const collectionNames = [
      'users',
      'bookings',
      'slots',
      'teachers',
      'instructors',
      'approvalTokens',
      'notifications',
      'payments',
      'supportConversations',
      'supportMessages',
      'verificationCodes'
    ];

    const schemas = {};

    // Fetch schemas for each collection
    for (const collectionName of collectionNames) {
      try {
        const collectionRef = collection(db, collectionName);
        const q = query(collectionRef, limit(10)); // Sample 10 documents
        const snapshot = await getDocs(q);

        if (snapshot.empty) {
          schemas[collectionName] = {
            exists: false,
            documentCount: 0,
            schema: {}
          };
          continue;
        }

        // Analyze all sampled documents
        const documentSchemas = [];
        snapshot.forEach(doc => {
          documentSchemas.push(analyzeDocument(doc));
        });

        // Merge all document schemas to create a comprehensive schema
        const mergedSchema = mergeSchemas(documentSchemas);

        schemas[collectionName] = {
          exists: true,
          documentCount: snapshot.size,
          sampledDocuments: snapshot.size,
          schema: mergedSchema
        };
      } catch (collectionError) {
        console.error(`Error fetching ${collectionName}:`, collectionError);
        schemas[collectionName] = {
          exists: false,
          error: collectionError.message
        };
      }
    }

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      collections: schemas
    }, { status: 200 });

  } catch (error) {
    console.error('Error fetching schemas:', error);
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}

/**
 * POST /api/schemas
 * Fetches schema for a specific collection
 */
export async function POST(request) {
  if (!db) {
    return NextResponse.json({ success: false, error: 'Firebase is not initialized' }, { status: 503 });
  }
  try {
    const { collectionName, sampleSize = 10 } = await request.json();

    if (!collectionName) {
      return NextResponse.json({
        success: false,
        error: 'Collection name is required'
      }, { status: 400 });
    }

    const collectionRef = collection(db, collectionName);
    const q = query(collectionRef, limit(sampleSize));
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return NextResponse.json({
        success: true,
        collectionName,
        exists: false,
        documentCount: 0,
        schema: {}
      });
    }

    // Analyze all sampled documents
    const documentSchemas = [];
    const sampleDocuments = [];

    snapshot.forEach(doc => {
      documentSchemas.push(analyzeDocument(doc));
      sampleDocuments.push({
        id: doc.id,
        data: doc.data()
      });
    });

    // Merge all document schemas
    const mergedSchema = mergeSchemas(documentSchemas);

    return NextResponse.json({
      success: true,
      collectionName,
      exists: true,
      documentCount: snapshot.size,
      sampledDocuments: snapshot.size,
      schema: mergedSchema,
      samples: sampleDocuments.slice(0, 3) // Return first 3 sample documents
    }, { status: 200 });

  } catch (error) {
    console.error('Error fetching collection schema:', error);
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}
