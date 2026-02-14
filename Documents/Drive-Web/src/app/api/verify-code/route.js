import { NextResponse } from 'next/server';
import { doc, getDoc, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

const COLLECTION = 'verificationCodes';

// Store verification code
export async function POST(request) {
  try {
    const { identifier, code, type = 'email' } = await request.json();

    if (!identifier || !code) {
      return NextResponse.json(
        { error: 'Identifier and code are required' },
        { status: 400 }
      );
    }

    // Store the verification code with expiration
    const docId = `${type}_${identifier.replace(/[^a-zA-Z0-9]/g, '_')}`;
    const docRef = doc(db, COLLECTION, docId);

    await setDoc(docRef, {
      identifier,
      code,
      type,
      createdAt: serverTimestamp(),
      expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
      verified: false,
    });

    return NextResponse.json({
      success: true,
      message: 'Verification code stored',
    });
  } catch (error) {
    console.error('Store code error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Verify code
export async function PUT(request) {
  try {
    const { identifier, code, type = 'email' } = await request.json();

    if (!identifier || !code) {
      return NextResponse.json(
        { error: 'Identifier and code are required' },
        { status: 400 }
      );
    }

    const docId = `${type}_${identifier.replace(/[^a-zA-Z0-9]/g, '_')}`;
    const docRef = doc(db, COLLECTION, docId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return NextResponse.json(
        { error: 'Verification code not found', valid: false },
        { status: 404 }
      );
    }

    const data = docSnap.data();

    // Check if expired
    const expiresAt = data.expiresAt?.toDate?.() || new Date(data.expiresAt);
    if (new Date() > expiresAt) {
      await deleteDoc(docRef);
      return NextResponse.json(
        { error: 'Verification code has expired', valid: false },
        { status: 400 }
      );
    }

    // Check if code matches
    if (data.code !== code) {
      return NextResponse.json(
        { error: 'Invalid verification code', valid: false },
        { status: 400 }
      );
    }

    // Mark as verified and delete the code
    await deleteDoc(docRef);

    return NextResponse.json({
      success: true,
      valid: true,
      message: 'Code verified successfully',
    });
  } catch (error) {
    console.error('Verify code error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
