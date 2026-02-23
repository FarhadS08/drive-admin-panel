import { NextResponse } from 'next/server';
import { doc, updateDoc, getDoc, serverTimestamp, collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export const dynamic = 'force-dynamic';

// GET - List all pending teachers for admin review
export async function GET() {
  try {
    const pendingTeachers = [];

    const usersSnapshot = await getDocs(collection(db, 'users'));
    usersSnapshot.docs.forEach((docSnap) => {
      const data = docSnap.data();
      if (data.type !== 'teacher' && data.role !== 'teacher') return;

      // Determine approval status from available fields
      const approvalStatus = data.approvalStatus
        || (data.isApproved === true ? 'approved' : null)
        || (data.status === 'pending' ? 'pending' : null)
        || (data.isApproved === false ? 'pending' : null)
        || 'pending';

      pendingTeachers.push({
        id: docSnap.id,
        uid: docSnap.id,
        name: data.name || `${data.firstName || data.firstname || ''} ${data.lastName || data.lastname || ''}`.trim(),
        firstName: data.firstName || data.firstname,
        lastName: data.lastName || data.lastname,
        phone: data.phone || data.phoneNumber,
        email: data.email,
        city: data.city || data.City || '',
        carType: data.carType || data.car || '',
        photoURL: data.photoURL || '',
        personalId: data.personalId || '',
        approvalStatus,
        createdAt: data.createdAt,
      });
    });

    return NextResponse.json({
      success: true,
      count: pendingTeachers.length,
      teachers: pendingTeachers,
    });
  } catch (error) {
    console.error('Error fetching teachers for admin:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// PATCH - Approve or reject a teacher
export async function PATCH(request) {
  try {
    const body = await request.json();
    const { teacherId, action } = body;

    if (!teacherId) {
      return NextResponse.json(
        { success: false, error: 'teacherId is required' },
        { status: 400 }
      );
    }

    if (!['approve', 'reject'].includes(action)) {
      return NextResponse.json(
        { success: false, error: 'action must be "approve" or "reject"' },
        { status: 400 }
      );
    }

    const newStatus = action === 'approve' ? 'approved' : 'rejected';
    const isApproved = action === 'approve';

    // Update all relevant collections
    const updates = {
      approvalStatus: newStatus,
      isApproved: isApproved,
      ...(isApproved && { isWorking: true, isAvailable: true }),
      updatedAt: serverTimestamp(),
    };

    const collections = ['users', 'teachers', 'instructors'];
    const updateResults = [];

    for (const col of collections) {
      const docRef = doc(db, col, teacherId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        await updateDoc(docRef, updates);
        updateResults.push({ collection: col, updated: true });
      } else {
        updateResults.push({ collection: col, updated: false, reason: 'not found' });
      }
    }

    return NextResponse.json({
      success: true,
      teacherId,
      action,
      approvalStatus: newStatus,
      updates: updateResults,
    });
  } catch (error) {
    console.error('Error updating teacher approval:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
