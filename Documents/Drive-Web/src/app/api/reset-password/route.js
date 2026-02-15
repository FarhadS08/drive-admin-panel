import { NextResponse } from 'next/server';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    const { phone, email, newPassword } = await request.json();

    if (!phone && !email) {
      return NextResponse.json(
        { success: false, error: 'Phone or email is required' },
        { status: 400 }
      );
    }

    if (!newPassword || newPassword.length < 6) {
      return NextResponse.json(
        { success: false, error: 'Password must be at least 6 characters' },
        { status: 400 }
      );
    }

    // Dynamically import firebase-admin to keep it server-only
    let adminAuth;
    try {
      const adminModule = await import('@/lib/firebaseAdmin');
      adminAuth = adminModule.adminAuth;
    } catch (adminError) {
      console.error('Firebase Admin SDK not configured:', adminError);
      return NextResponse.json(
        { success: false, error: 'სერვერის კონფიგურაცია არასრულია. დაუკავშირდით ადმინისტრატორს.' },
        { status: 500 }
      );
    }

    let uid;

    if (phone) {
      // Teachers use synthetic email: {phone}@drivenet.ge
      const digits = phone.replace(/\D/g, '');
      const syntheticEmail = `${digits}@drivenet.ge`;

      try {
        const userRecord = await adminAuth.getUserByEmail(syntheticEmail);
        uid = userRecord.uid;
      } catch (err) {
        console.error('User lookup error:', err);
        return NextResponse.json(
          { success: false, error: 'ამ ნომერზე ანგარიში არ მოიძებნა' },
          { status: 404 }
        );
      }
    } else if (email) {
      try {
        const userRecord = await adminAuth.getUserByEmail(email);
        uid = userRecord.uid;
      } catch (err) {
        console.error('User lookup error:', err);
        return NextResponse.json(
          { success: false, error: 'ამ ელფოსტაზე ანგარიში არ მოიძებნა' },
          { status: 404 }
        );
      }
    }

    // Update the user's password
    await adminAuth.updateUser(uid, { password: newPassword });

    return NextResponse.json({
      success: true,
      message: 'Password updated successfully',
    });
  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json(
      { success: false, error: 'პაროლის შეცვლა ვერ მოხერხდა' },
      { status: 500 }
    );
  }
}
