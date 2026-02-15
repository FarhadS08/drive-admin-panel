import { NextResponse } from 'next/server';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export const dynamic = 'force-dynamic';

// GET user profile
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ success: false, error: 'User ID required' }, { status: 400 });
    }

    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    const userData = userSnap.data();
    return NextResponse.json({
      success: true,
      user: {
        id: userSnap.id,
        name: userData.name || userData.displayName || `${userData.firstName || ''} ${userData.lastName || ''}`.trim(),
        firstName: userData.firstName,
        lastName: userData.lastName,
        phone: userData.phone || userData.phoneNumber,
        email: userData.email,
        photoURL: userData.photoURL,
        city: userData.city,
        type: userData.type,
        notificationsEnabled: userData.notificationsEnabled !== false,
        createdAt: userData.createdAt,
        ...userData,
      },
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// PUT update user profile
export async function PUT(request) {
  try {
    const body = await request.json();
    const { userId, ...updateData } = body;

    if (!userId) {
      return NextResponse.json({ success: false, error: 'User ID required' }, { status: 400 });
    }

    // Sanitize update data - only allow specific fields
    const allowedFields = [
      'name', 'firstName', 'lastName', 'phone', 'phoneNumber',
      'city', 'photoURL', 'notificationsEnabled', 'language'
    ];

    const sanitizedData = {};
    for (const field of allowedFields) {
      if (updateData[field] !== undefined) {
        sanitizedData[field] = updateData[field];
      }
    }

    // Add timestamp
    sanitizedData.updatedAt = serverTimestamp();

    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, sanitizedData);

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully',
      updated: Object.keys(sanitizedData),
    });
  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
