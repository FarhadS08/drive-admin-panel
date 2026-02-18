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

    // Fields allowed on the users collection (shared for students & teachers)
    const userAllowedFields = [
      'name', 'firstName', 'lastName', 'phone', 'phoneNumber',
      'city', 'photoURL', 'notificationsEnabled', 'language',
      'isAvailable', 'isWorking'
    ];

    // Additional fields allowed on teachers/instructors collections
    const teacherAllowedFields = [
      'carType', 'carBrand', 'carModel', 'teachingType', 'streetAddress',
      'lessonDuration', 'cityPrice', 'fieldPrice', 'morningPrice',
      'price', 'gears', 'classTypes', 'about', 'isAvailable', 'isWorking',
      'bankDetails'
    ];

    const userSanitized = {};
    const teacherSanitized = {};

    for (const field of userAllowedFields) {
      if (updateData[field] !== undefined) {
        userSanitized[field] = updateData[field];
      }
    }

    for (const field of teacherAllowedFields) {
      if (updateData[field] !== undefined) {
        teacherSanitized[field] = updateData[field];
      }
    }

    const timestamp = serverTimestamp();

    // Always update users collection
    if (Object.keys(userSanitized).length > 0) {
      userSanitized.updatedAt = timestamp;
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, userSanitized);
    }

    // If there are teacher-specific fields, also update teachers + instructors collections
    const hasTeacherFields = Object.keys(teacherSanitized).length > 0;

    // Check if user is a teacher - also mirror shared fields to teachers/instructors
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    const isTeacher = userSnap.exists() && (userSnap.data().type === 'teacher');

    if (isTeacher) {
      // Merge shared fields (name, phone, city, photoURL) into teacher update
      const teacherUpdate = { ...teacherSanitized };
      for (const field of ['name', 'firstName', 'lastName', 'phone', 'city', 'photoURL']) {
        if (userSanitized[field] !== undefined) {
          teacherUpdate[field] = userSanitized[field];
        }
      }

      if (Object.keys(teacherUpdate).length > 0) {
        teacherUpdate.updatedAt = timestamp;

        // Update teachers collection
        const teacherRef = doc(db, 'teachers', userId);
        const teacherSnap = await getDoc(teacherRef);
        if (teacherSnap.exists()) {
          await updateDoc(teacherRef, teacherUpdate);
        }

        // Update instructors collection (mirror)
        const instructorRef = doc(db, 'instructors', userId);
        const instructorSnap = await getDoc(instructorRef);
        if (instructorSnap.exists()) {
          await updateDoc(instructorRef, teacherUpdate);
        }
      }
    }

    const allUpdated = [...Object.keys(userSanitized), ...Object.keys(teacherSanitized)];

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully',
      updated: allUpdated,
    });
  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
