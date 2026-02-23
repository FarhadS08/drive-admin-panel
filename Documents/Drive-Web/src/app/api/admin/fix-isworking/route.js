import { NextResponse } from 'next/server';
import { collection, getDocs, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export const dynamic = 'force-dynamic';

// POST - One-time migration: set isWorking=true for all approved teachers that have isWorking=false
export async function POST() {
  try {
    const usersSnapshot = await getDocs(collection(db, 'users'));
    const fixed = [];
    const skipped = [];

    for (const docSnap of usersSnapshot.docs) {
      const data = docSnap.data();

      // Only process teachers
      if (data.type !== 'teacher' && data.role !== 'teacher') continue;

      const approvalStatus = data.approvalStatus
        || (data.isApproved === true ? 'approved' : 'pending');

      // Only fix approved teachers that have isWorking set to false
      if (approvalStatus === 'approved' && data.isWorking === false) {
        const updates = {
          isWorking: true,
          updatedAt: serverTimestamp(),
        };

        // Update in all three collections
        const collections = ['users', 'teachers', 'instructors'];
        for (const col of collections) {
          try {
            await updateDoc(doc(db, col, docSnap.id), updates);
          } catch {
            // Doc may not exist in all collections, that's fine
          }
        }

        fixed.push({
          id: docSnap.id,
          name: data.name || `${data.firstName || ''} ${data.lastName || ''}`.trim(),
        });
      } else {
        skipped.push({
          id: docSnap.id,
          reason: approvalStatus !== 'approved' ? 'not approved' : 'isWorking already correct',
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: `Fixed ${fixed.length} teachers, skipped ${skipped.length}`,
      fixed,
      skipped,
    });
  } catch (error) {
    console.error('Migration error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// GET - Dry run: show which teachers would be fixed without making changes
export async function GET() {
  try {
    const usersSnapshot = await getDocs(collection(db, 'users'));
    const wouldFix = [];
    const alreadyOk = [];

    for (const docSnap of usersSnapshot.docs) {
      const data = docSnap.data();

      if (data.type !== 'teacher' && data.role !== 'teacher') continue;

      const approvalStatus = data.approvalStatus
        || (data.isApproved === true ? 'approved' : 'pending');

      const entry = {
        id: docSnap.id,
        name: data.name || `${data.firstName || ''} ${data.lastName || ''}`.trim(),
        approvalStatus,
        isWorking: data.isWorking,
        isAvailable: data.isAvailable,
      };

      if (approvalStatus === 'approved' && data.isWorking === false) {
        wouldFix.push(entry);
      } else {
        alreadyOk.push(entry);
      }
    }

    return NextResponse.json({
      success: true,
      message: `${wouldFix.length} teachers need fixing. Use POST to apply.`,
      wouldFix,
      alreadyOk,
    });
  } catch (error) {
    console.error('Dry run error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
