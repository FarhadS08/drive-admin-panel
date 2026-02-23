import { NextResponse } from 'next/server';
import { collection, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export async function GET() {
  const debug = {
    timestamp: new Date().toISOString(),
    firebaseConfig: {
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'NOT SET',
      hasApiKey: !!process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      hasAuthDomain: !!process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    },
    dbInitialized: !!db,
  };

  try {
    // Try to fetch teachers
    console.log('Debug: Attempting to fetch teachers...');
    const snapshot = await getDocs(collection(db, 'teachers'));

    debug.teachersCollection = {
      success: true,
      count: snapshot.size,
      empty: snapshot.empty,
      docs: snapshot.docs.map(doc => ({
        id: doc.id,
        hasData: !!doc.data(),
        fields: Object.keys(doc.data() || {}),
      })),
    };

    if (!snapshot.empty) {
      // Get first teacher as sample
      const firstDoc = snapshot.docs[0];
      debug.sampleTeacher = {
        id: firstDoc.id,
        data: firstDoc.data(),
      };
    }
  } catch (error) {
    debug.teachersCollection = {
      success: false,
      error: error.message,
      code: error.code,
      stack: error.stack?.split('\n').slice(0, 5),
    };
  }

  // Try seeding
  try {
    console.log('Debug: Attempting to seed...');
    const seedUrl = new URL('/api/seed-teachers', process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000');
    debug.seedUrl = seedUrl.toString();

    // Don't actually call seed, just check if collection is empty
    debug.needsSeeding = debug.teachersCollection?.empty === true;
  } catch (error) {
    debug.seedError = error.message;
  }

  // Test writing a notification directly
  try {
    const ref = await addDoc(collection(db, 'notifications'), {
      userId: 'debug-test',
      type: 'system',
      title: 'Debug test',
      message: 'Written from API route at ' + new Date().toISOString(),
      read: false,
      createdAt: serverTimestamp(),
    });
    debug.notificationWrite = { success: true, id: ref.id };
  } catch (error) {
    debug.notificationWrite = { success: false, error: error.message, code: error.code };
  }

  return NextResponse.json(debug, { status: 200 });
}
