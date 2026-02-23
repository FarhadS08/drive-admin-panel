import { NextResponse } from 'next/server';
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { sendPushNotification } from '@/lib/sendPushNotification';

export const dynamic = 'force-dynamic';

// Secret token to protect the cron endpoint from public access.
// Set CRON_SECRET in your environment variables and pass it as the
// Authorization header when calling this route from your cron service.
const CRON_SECRET = process.env.CRON_SECRET;

/**
 * GET /api/reminders
 *
 * Intended to be called by an external cron job every 15–30 minutes.
 * Finds confirmed bookings whose lesson starts in 1h45m–2h15m from now,
 * sends a 2-hour reminder push notification + in-app notification to both
 * the student and teacher, and marks the booking as reminderSent=true.
 *
 * Protect the endpoint by setting CRON_SECRET env var and passing it as:
 *   Authorization: Bearer <CRON_SECRET>
 */
export async function GET(request) {
  // Authorization check (skip if CRON_SECRET not configured)
  if (CRON_SECRET) {
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${CRON_SECRET}`) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
  }

  try {
    const now = new Date();

    // Window: lessons starting between 1h45m and 2h15m from now
    const windowStart = new Date(now.getTime() + 105 * 60 * 1000); // +1h45m
    const windowEnd = new Date(now.getTime() + 135 * 60 * 1000);   // +2h15m

    const windowStartISO = windowStart.toISOString();
    const windowEndISO = windowEnd.toISOString();

    // Query confirmed bookings in the reminder window that haven't been reminded yet
    const remindersQuery = query(
      collection(db, 'bookings'),
      where('status', '==', 'confirmed'),
      where('reminderSent', '==', false),
      where('lessonDateTime', '>=', windowStartISO),
      where('lessonDateTime', '<=', windowEndISO)
    );

    const snapshot = await getDocs(remindersQuery);

    if (snapshot.empty) {
      return NextResponse.json({ success: true, reminded: 0 });
    }

    let reminded = 0;
    const errors = [];

    for (const bookingDoc of snapshot.docs) {
      const booking = bookingDoc.data();
      const { studentId, teacherId, studentName, teacherName, date, times, city } = booking;
      const time = times?.[0] || '';
      const lessonLabel = `${date} ${time}${city ? ` · ${city}` : ''}`;

      try {
        // In-app notifications for both parties
        await Promise.all([
          addDoc(collection(db, 'notifications'), {
            userId: studentId,
            type: 'booking_reminder',
            title: '⏰ გაკვეთილის შეხსენება',
            message: `${teacherName} - ${lessonLabel} (2 საათში)`,
            data: { bookingId: bookingDoc.id },
            read: false,
            createdAt: serverTimestamp(),
          }),
          addDoc(collection(db, 'notifications'), {
            userId: teacherId,
            type: 'booking_reminder',
            title: '⏰ გაკვეთილის შეხსენება',
            message: `${studentName} - ${lessonLabel} (2 საათში)`,
            data: { bookingId: bookingDoc.id },
            read: false,
            createdAt: serverTimestamp(),
          }),
        ]);

        // FCM push notifications for both parties
        await Promise.all([
          sendPushNotification(studentId, {
            title: '⏰ გაკვეთილის შეხსენება',
            body: `${teacherName} - ${lessonLabel} (2 საათში)`,
            data: { bookingId: bookingDoc.id, url: '/student/plans' },
          }),
          sendPushNotification(teacherId, {
            title: '⏰ გაკვეთილის შეხსენება',
            body: `${studentName} - ${lessonLabel} (2 საათში)`,
            data: { bookingId: bookingDoc.id, url: '/teacher/plans' },
          }),
        ]);

        // Mark booking so we don't send duplicate reminders
        await updateDoc(doc(db, 'bookings', bookingDoc.id), {
          reminderSent: true,
          reminderSentAt: serverTimestamp(),
        });

        reminded++;
      } catch (err) {
        console.error(`Reminder failed for booking ${bookingDoc.id}:`, err);
        errors.push({ bookingId: bookingDoc.id, error: err.message });
      }
    }

    return NextResponse.json({ success: true, reminded, errors: errors.length ? errors : undefined });
  } catch (error) {
    console.error('Reminders cron error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
