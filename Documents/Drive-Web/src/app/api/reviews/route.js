import { NextResponse } from 'next/server';
import { collection, query, where, getDocs, addDoc, updateDoc, getDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { verifyAuthToken } from '@/lib/authVerify';

export const dynamic = 'force-dynamic';

// POST - Submit a review for a completed lesson
export async function POST(request) {
  try {
    const decodedToken = await verifyAuthToken(request);
    if (!decodedToken) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    const studentId = decodedToken.uid;
    const body = await request.json();
    const { bookingId, teacherId, rating, comment } = body;

    if (!bookingId || !teacherId || !rating) {
      return NextResponse.json(
        { success: false, error: 'bookingId, teacherId, and rating are required' },
        { status: 400 }
      );
    }

    if (rating < 1 || rating > 5 || !Number.isInteger(Number(rating))) {
      return NextResponse.json(
        { success: false, error: 'Rating must be an integer between 1 and 5' },
        { status: 400 }
      );
    }

    // Verify the booking belongs to this student and is completed
    const bookingRef = doc(db, 'bookings', bookingId);
    const bookingSnap = await getDoc(bookingRef);

    if (!bookingSnap.exists()) {
      return NextResponse.json({ success: false, error: 'Booking not found' }, { status: 404 });
    }

    const booking = bookingSnap.data();

    if (booking.studentId !== studentId) {
      return NextResponse.json(
        { success: false, error: 'You are not the student for this booking' },
        { status: 403 }
      );
    }

    if (booking.status !== 'completed') {
      return NextResponse.json(
        { success: false, error: 'You can only review completed lessons' },
        { status: 409 }
      );
    }

    // Prevent duplicate reviews for the same booking
    const existingQuery = query(
      collection(db, 'reviews'),
      where('studentId', '==', studentId),
      where('bookingId', '==', bookingId)
    );
    const existingSnap = await getDocs(existingQuery);
    if (!existingSnap.empty) {
      return NextResponse.json(
        { success: false, error: 'You have already reviewed this lesson' },
        { status: 409 }
      );
    }

    // Fetch student name
    const studentSnap = await getDoc(doc(db, 'users', studentId));
    const studentData = studentSnap.exists() ? studentSnap.data() : {};
    const studentName =
      studentData.name ||
      studentData.Name ||
      `${studentData.firstName || studentData.firstname || ''} ${studentData.lastName || studentData.lastname || ''}`.trim() ||
      'Student';

    // Create the review
    await addDoc(collection(db, 'reviews'), {
      studentId,
      studentName,
      teacherId,
      bookingId,
      rating: Number(rating),
      comment: comment?.trim() || '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // Recalculate teacher average rating
    try {
      const allReviewsSnap = await getDocs(
        query(collection(db, 'reviews'), where('teacherId', '==', teacherId))
      );
      const ratings = allReviewsSnap.docs.map((d) => d.data().rating);
      const avg = ratings.reduce((sum, r) => sum + r, 0) / ratings.length;

      await updateDoc(doc(db, 'users', teacherId), {
        rating: avg,
        ratingCount: ratings.length,
      });
    } catch (ratingErr) {
      console.error('Rating recalculation error (review still saved):', ratingErr);
    }

    // Notify teacher of new review
    try {
      await addDoc(collection(db, 'notifications'), {
        userId: teacherId,
        type: 'review_received',
        title: 'ახალი შეფასება',
        message: `${studentName} - ${rating} ⭐`,
        data: { bookingId, studentId, rating },
        read: false,
        createdAt: serverTimestamp(),
      });
    } catch (notifyErr) {
      console.error('Notification error (review still saved):', notifyErr);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error submitting review:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
