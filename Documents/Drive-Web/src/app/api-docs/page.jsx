"use client";

import { useState } from 'react';

export default function ApiDocsPage() {
  const [schemas, setSchemas] = useState(null);
  const [specificSchema, setSpecificSchema] = useState(null);
  const [collectionName, setCollectionName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAllSchemas = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/schemas');
      const data = await response.json();
      setSchemas(data);
      setSpecificSchema(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchSpecificSchema = async () => {
    if (!collectionName) {
      setError('Please enter a collection name');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/schemas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ collectionName, sampleSize: 10 })
      });
      const data = await response.json();
      setSpecificSchema(data);
      setSchemas(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '40px', fontFamily: 'system-ui', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '30px' }}>Firebase Collection Schemas API</h1>

      <div style={{ marginBottom: '40px', padding: '20px', background: '#f5f5f5', borderRadius: '8px' }}>
        <h2>API Endpoints</h2>

        <div style={{ marginTop: '20px' }}>
          <h3>1. GET /api/schemas</h3>
          <p>Fetches schemas of all Firebase collections by sampling documents.</p>
          <button
            onClick={fetchAllSchemas}
            disabled={loading}
            style={{
              padding: '10px 20px',
              background: '#0070f3',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: loading ? 'not-allowed' : 'pointer',
              marginTop: '10px'
            }}
          >
            {loading ? 'Loading...' : 'Fetch All Schemas'}
          </button>
        </div>

        <div style={{ marginTop: '30px' }}>
          <h3>2. POST /api/schemas</h3>
          <p>Fetches schema for a specific collection with sample documents.</p>
          <div style={{ marginTop: '10px' }}>
            <input
              type="text"
              placeholder="Collection name (e.g., users, bookings)"
              value={collectionName}
              onChange={(e) => setCollectionName(e.target.value)}
              style={{
                padding: '10px',
                width: '300px',
                border: '1px solid #ddd',
                borderRadius: '5px',
                marginRight: '10px'
              }}
            />
            <button
              onClick={fetchSpecificSchema}
              disabled={loading}
              style={{
                padding: '10px 20px',
                background: '#0070f3',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? 'Loading...' : 'Fetch Schema'}
            </button>
          </div>
        </div>

        <div style={{ marginTop: '30px' }}>
          <h3>3. GET /api/collections</h3>
          <p>Lists all available collections and their status.</p>
          <pre style={{
            background: '#1e1e1e',
            color: '#d4d4d4',
            padding: '15px',
            borderRadius: '5px',
            overflow: 'auto'
          }}>
            GET /api/collections
          </pre>
        </div>
      </div>

      {error && (
        <div style={{
          padding: '15px',
          background: '#fee',
          color: '#c00',
          borderRadius: '5px',
          marginBottom: '20px'
        }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {schemas && (
        <div style={{ marginTop: '30px' }}>
          <h2>All Collection Schemas</h2>
          <pre style={{
            background: '#1e1e1e',
            color: '#d4d4d4',
            padding: '20px',
            borderRadius: '8px',
            overflow: 'auto',
            fontSize: '13px',
            lineHeight: '1.5'
          }}>
            {JSON.stringify(schemas, null, 2)}
          </pre>
        </div>
      )}

      {specificSchema && (
        <div style={{ marginTop: '30px' }}>
          <h2>Schema for: {specificSchema.collectionName}</h2>
          <pre style={{
            background: '#1e1e1e',
            color: '#d4d4d4',
            padding: '20px',
            borderRadius: '8px',
            overflow: 'auto',
            fontSize: '13px',
            lineHeight: '1.5'
          }}>
            {JSON.stringify(specificSchema, null, 2)}
          </pre>
        </div>
      )}

      {!schemas && !specificSchema && !loading && (
        <div style={{ marginTop: '40px', padding: '30px', background: '#f9f9f9', borderRadius: '8px' }}>
          <h3>Usage Examples</h3>

          <div style={{ marginTop: '20px' }}>
            <h4>Fetch all schemas (JavaScript):</h4>
            <pre style={{
              background: '#1e1e1e',
              color: '#d4d4d4',
              padding: '15px',
              borderRadius: '5px',
              overflow: 'auto'
            }}>
{`const response = await fetch('/api/schemas');
const data = await response.json();
console.log(data.collections);`}
            </pre>
          </div>

          <div style={{ marginTop: '20px' }}>
            <h4>Fetch specific collection schema (JavaScript):</h4>
            <pre style={{
              background: '#1e1e1e',
              color: '#d4d4d4',
              padding: '15px',
              borderRadius: '5px',
              overflow: 'auto'
            }}>
{`const response = await fetch('/api/schemas', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    collectionName: 'users',
    sampleSize: 10
  })
});
const data = await response.json();
console.log(data.schema);`}
            </pre>
          </div>

          <div style={{ marginTop: '20px' }}>
            <h4>Using cURL:</h4>
            <pre style={{
              background: '#1e1e1e',
              color: '#d4d4d4',
              padding: '15px',
              borderRadius: '5px',
              overflow: 'auto'
            }}>
{`# Get all schemas
curl http://localhost:3000/api/schemas

# Get specific collection schema
curl -X POST http://localhost:3000/api/schemas \\
  -H "Content-Type: application/json" \\
  -d '{"collectionName":"users","sampleSize":10}'`}
            </pre>
          </div>
        </div>
      )}

      <div style={{ marginTop: '40px', padding: '20px', background: '#e3f2fd', borderRadius: '8px' }}>
        <h3>📝 Schema Information</h3>
        <p>The API analyzes documents from each collection and provides:</p>
        <ul>
          <li><strong>Field types:</strong> string, number, boolean, array, object, timestamp, null</li>
          <li><strong>Array item types:</strong> Types of elements within arrays</li>
          <li><strong>Nested objects:</strong> Structure of nested object properties</li>
          <li><strong>Examples:</strong> Sample values from actual documents</li>
          <li><strong>Required fields:</strong> Fields present in all sampled documents</li>
        </ul>
      </div>
    </div>
  );
}
