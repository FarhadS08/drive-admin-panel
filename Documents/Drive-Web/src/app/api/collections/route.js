import { NextResponse } from 'next/server';
import { collection, getDocs, limit, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export const dynamic = 'force-dynamic';

/**
 * GET /api/collections
 * Lists all available collections and their document counts
 */
export async function GET() {
  if (!db) {
    return NextResponse.json({ success: false, error: 'Firebase is not initialized' }, { status: 503 });
  }
  try {
    // List of collections to check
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

    const collections = {};

    for (const collectionName of collectionNames) {
      try {
        const collectionRef = collection(db, collectionName);
        const snapshot = await getDocs(query(collectionRef, limit(1)));

        collections[collectionName] = {
          exists: !snapshot.empty,
          hasDocuments: !snapshot.empty
        };
      } catch (error) {
        collections[collectionName] = {
          exists: false,
          error: error.message
        };
      }
    }

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      collections
    });

  } catch (error) {
    console.error('Error listing collections:', error);
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}
