import { NextResponse } from 'next/server';
import { collection, query, where, getDocs, doc, getDoc, updateDoc, addDoc, serverTimestamp, writeBatch, runTransaction, deleteField } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { verifyAuthToken } from '@/lib/authVerify';
import { DEFAULT_TIMES, toLocalDateString } from '@/lib/constants';
import { sendPushNotification } from '@/lib/sendPushNotification';

export const dynamic = 'force-dynamic';

// Valid booking statuses
const BOOKING_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled', 'no-show'];

// Statuses that allow cancel/reschedule
const ACTIONABLE_STATUSES = ['pending', 'confirmed'];

/**
 * Compute tomorrow's date as YYYY-MM-DD in local timezone.
 */
function getTomorrowDateString() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return toLocalDateString(tomorrow);
}

/**
 * Check teacher availability for a given date and set of times.
 * Returns { allowed: true } or { allowed: false, reason: string }.
 */
async function checkTeacherAvailability(teacherId, date, times) {
  // Check if teacher is active
  const teacherDoc = await getDoc(doc(db, 'users', teacherId));
  if (teacherDoc.exists()) {
    const t = teacherDoc.data();
    if (t.isAvailable === false || t.isWorking === false) {
      return { allowed: false, reason: 'Teacher is not currently available' };
    }
  }

  // Check custom availability for this date
  const availabilityQuery = query(
    collection(db, 'teacherAvailability'),
    where('teacherId', '==', teacherId),
    where('date', '==', date)
  );
  const availabilitySnap = await getDocs(availabilityQuery);

  let allowedTimes = DEFAULT_TIMES;
  if (!availabilitySnap.empty) {
    const availability = availabilitySnap.docs[0].data();
    if (availability.isUnavailable) {
      return { allowed: false, reason: 'Teacher has marked this day as unavailable' };
    }
    if (availability.times && availability.times.length > 0) {
      allowedTimes = availability.times;
    }
  }

  // Verify all requested times are in the teacher's available times
  const disallowedTimes = times.filter((t) => !allowedTimes.includes(t));
  if (disallowedTimes.length > 0) {
    return { allowed: false, reason: `Times not available: ${disallowedTimes.join(', ')}` };
  }

  return { allowed: true };
}

// GET bookings for a user (student or teacher)
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const role = searchParams.get('role') || 'student'; // 'student' or 'teacher'
    const status = searchParams.get('status'); // optional filter

    if (!userId) {
      return NextResponse.json({ success: false, error: 'User ID required' }, { status: 400 });
    }

    // Build query based on role
    const fieldName = role === 'teacher' ? 'teacherId' : 'studentId';

    // Query without orderBy to avoid requiring composite indexes
    let bookingsQuery;
    if (status) {
      bookingsQuery = query(
        collection(db, 'bookings'),
        where(fieldName, '==', userId),
        where('status', '==', status)
      );
    } else {
      bookingsQuery = query(
        collection(db, 'bookings'),
        where(fieldName, '==', userId)
      );
    }

    const bookingsSnap = await getDocs(bookingsQuery);

    const bookings = [];
    for (const bookingDoc of bookingsSnap.docs) {
      const data = bookingDoc.data();

      // Fetch related teacher/student info
      let relatedUserName = '';
      let relatedUserPhoto = '';

      if (role === 'student' && data.teacherId) {
        // Fetch teacher info for student view
        const teacherRef = doc(db, 'users', data.teacherId);
        const teacherSnap = await getDoc(teacherRef);
        if (teacherSnap.exists()) {
          const teacherData = teacherSnap.data();
          relatedUserName = teacherData.name || `${teacherData.firstName || ''} ${teacherData.lastName || ''}`.trim();
          relatedUserPhoto = teacherData.photoURL;
        }
      } else if (role === 'teacher' && data.studentId) {
        // Fetch student info for teacher view
        const studentRef = doc(db, 'users', data.studentId);
        const studentSnap = await getDoc(studentRef);
        if (studentSnap.exists()) {
          const studentData = studentSnap.data();
          relatedUserName = studentData.name || `${studentData.firstName || ''} ${studentData.lastName || ''}`.trim();
          relatedUserPhoto = studentData.photoURL;
        }
      }

      bookings.push({
        id: bookingDoc.id,
        ...data,
        // Add formatted date if timestamp exists
        formattedDate: data.date || formatTimestamp(data.createdAt),
        // Add related user info
        relatedUserName: relatedUserName || data.teacherName || data.studentName || 'უცნობი',
        relatedUserPhoto,
        // Ensure times is an array
        times: data.times || [],
      });
    }

    // Sort by date descending (newest first), then by createdAt
    bookings.sort((a, b) => {
      if (a.date && b.date && a.date !== b.date) return b.date.localeCompare(a.date);
      return 0; // preserve order if dates are equal
    });

    return NextResponse.json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// Helper to format Firestore timestamp
function formatTimestamp(timestamp) {
  if (!timestamp) return '';

  try {
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp.seconds * 1000);
    const months = ['იანვარი', 'თებერვალი', 'მარტი', 'აპრილი', 'მაისი', 'ივნისი',
                    'ივლისი', 'აგვისტო', 'სექტემბერი', 'ოქტომბერი', 'ნოემბერი', 'დეკემბერი'];
    return `${date.getDate()} ${months[date.getMonth()]}`;
  } catch {
    return '';
  }
}

// POST - Create bookings (with double-booking prevention)
// Supports multi-day atomic booking: all dates succeed or all fail.
// Each time slot becomes its own independent booking document so students
// can reschedule or cancel individual lessons separately.
//
// Accepts EITHER:
//   { date, times }                         — single-date (backward compat)
//   { bookings: { "YYYY-MM-DD": ["HH:MM", ...], ... } }  — multi-date
export async function POST(request) {
  try {
    const body = await request.json();
    const {
      idempotencyKey,
      studentId,
      studentName,
      teacherId,
      teacherName,
      // Single-date (backward compat)
      date,
      times,
      // Multi-date
      bookings: bookingsMap,
      classType,
      gear,
      city,
      price,
      paymentMethod,
      cardLastFour,
    } = body;

    // Normalize input to a dateTimesMap: { "YYYY-MM-DD": ["HH:MM", ...], ... }
    let dateTimesMap = {};
    if (bookingsMap && typeof bookingsMap === 'object' && Object.keys(bookingsMap).length > 0) {
      dateTimesMap = bookingsMap;
    } else if (date && times && times.length > 0) {
      dateTimesMap = { [date]: times };
    }

    const allDates = Object.keys(dateTimesMap);
    const totalSlotCount = allDates.reduce((sum, d) => sum + dateTimesMap[d].length, 0);

    if (!studentId || !teacherId || allDates.length === 0 || totalSlotCount === 0) {
      return NextResponse.json(
        { success: false, error: 'studentId, teacherId, and at least one date with times are required' },
        { status: 400 }
      );
    }

    // Idempotency check: if bookings with this key already exist, return them
    if (idempotencyKey) {
      const existingQuery = query(
        collection(db, 'bookings'),
        where('idempotencyKey', '==', idempotencyKey)
      );
      const existingSnap = await getDocs(existingQuery);
      if (!existingSnap.empty) {
        const existingIds = existingSnap.docs.map((d) => d.id);
        return NextResponse.json({
          success: true,
          bookingId: existingIds[0],
          bookingIds: existingIds,
          deduplicated: true,
        });
      }
    }

    // Validate all dates are at least tomorrow
    const minDate = getTomorrowDateString();
    for (const bookingDate of allDates) {
      if (bookingDate < minDate) {
        return NextResponse.json(
          { success: false, error: `Booking date ${bookingDate} is in the past. Only tomorrow onwards is allowed.` },
          { status: 400 }
        );
      }
    }

    // Validate all requested times against allowed time slots
    const validTimesSet = new Set(DEFAULT_TIMES);
    for (const bookingDate of allDates) {
      for (const time of dateTimesMap[bookingDate]) {
        if (!validTimesSet.has(time)) {
          return NextResponse.json(
            { success: false, error: `Invalid time slot: ${time}` },
            { status: 400 }
          );
        }
      }
    }

    // Fetch teacher info (needed for price resolution, teacher name, and lesson duration)
    let resolvedTeacherName = teacherName;
    let resolvedLessonDuration = 45;
    const teacherDoc = await getDoc(doc(db, 'users', teacherId));
    if (teacherDoc.exists()) {
      const teacherData = teacherDoc.data();

      // Verify teacher is approved and active
      const teacherStatus = teacherData.approvalStatus || (teacherData.isApproved === true ? 'approved' : 'pending');
      if (teacherStatus !== 'approved' || teacherData.isAvailable === false || teacherData.isWorking === false) {
        return NextResponse.json(
          { success: false, error: 'Teacher is not available for bookings' },
          { status: 403 }
        );
      }

      resolvedTeacherName = resolvedTeacherName || teacherData.name || teacherData.Name || `${teacherData.firstName || ''} ${teacherData.lastName || ''}`.trim();
      resolvedLessonDuration = parseInt(teacherData.lessonDuration || teacherData.LessonDuration || teacherData.duration) || 45;
    } else {
      return NextResponse.json(
        { success: false, error: 'Teacher not found' },
        { status: 404 }
      );
    }

    // Enforce 50 GEL base price cap + 5 GEL commission = 55 max
    const basePrice = Math.min(
      parseFloat(price) || parseFloat(teacherDoc.data().cityPrice) || parseFloat(teacherDoc.data().CityPrice) || parseFloat(teacherDoc.data().price) || 40,
      50
    );
    const perSlotPrice = basePrice + 5;

    // Verify teacher availability for every date before attempting the transaction
    for (const bookingDate of allDates) {
      const availCheck = await checkTeacherAvailability(teacherId, bookingDate, dateTimesMap[bookingDate]);
      if (!availCheck.allowed) {
        return NextResponse.json(
          { success: false, error: `${bookingDate}: ${availCheck.reason}` },
          { status: 409 }
        );
      }
    }

    // Pre-create one booking ref per time slot (across all dates)
    // so Firestore doc IDs are available inside the transaction
    const slotEntries = []; // { date, time, bookingRef }
    for (const bookingDate of allDates) {
      for (const time of dateTimesMap[bookingDate]) {
        slotEntries.push({
          date: bookingDate,
          time,
          bookingRef: doc(collection(db, 'bookings')),
        });
      }
    }

    // Single atomic transaction for ALL dates and time slots
    try {
      await runTransaction(db, async (transaction) => {
        // Step 1: READ — check every slot across all dates is available
        const slotReads = [];
        for (const entry of slotEntries) {
          const slotId = `${teacherId}_${entry.date}_${entry.time}`;
          const slotRef = doc(db, 'slots', slotId);
          const slotSnap = await transaction.get(slotRef);

          if (slotSnap.exists()) {
            const slotStatus = slotSnap.data().status;
            if (slotStatus === 'booked' || slotStatus === 'unavailable') {
              const err = new Error(`Slot ${entry.time} on ${entry.date} is ${slotStatus === 'booked' ? 'already booked' : 'unavailable'}`);
              err.code = 'SLOT_TAKEN';
              throw err;
            }
          }
          slotReads.push({ slotRef, ...entry });
        }

        // Step 2: WRITE — create booking, slot, and payment docs for each slot
        const PLATFORM_COMMISSION = 5;
        for (const { slotRef, date: slotDate, time, bookingRef } of slotReads) {
          // Booking document (one per time slot — independent cancel/reschedule)
          transaction.set(bookingRef, {
            studentId,
            studentName: studentName || 'Student',
            teacherId,
            teacherName: resolvedTeacherName || 'Teacher',
            date: slotDate,
            times: [time],
            lessonDuration: resolvedLessonDuration,
            classType: classType || 'city',
            gear: gear || 'manual',
            city: city || '',
            price: perSlotPrice,
            totalPrice: perSlotPrice,
            status: 'confirmed',
            // ISO datetime of lesson start — used by reminder cron
            lessonDateTime: new Date(`${slotDate}T${time}:00`).toISOString(),
            reminderSent: false,
            ...(idempotencyKey ? { idempotencyKey } : {}),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });

          // Mark slot as booked
          transaction.set(slotRef, {
            teacherId,
            date: slotDate,
            time,
            status: 'booked',
            bookingId: bookingRef.id,
            studentId,
            updatedAt: serverTimestamp(),
          }, { merge: true });

          // Payment record per booking
          const paymentRef = doc(collection(db, 'payments'));
          transaction.set(paymentRef, {
            studentId,
            teacherId,
            bookingId: bookingRef.id,
            amount: perSlotPrice,
            commission: PLATFORM_COMMISSION,
            teacherAmount: perSlotPrice - PLATFORM_COMMISSION,
            method: paymentMethod || 'card',
            cardLastFour: cardLastFour || '****',
            status: 'completed',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      });
    } catch (txError) {
      if (txError.code === 'SLOT_TAKEN') {
        return NextResponse.json(
          { success: false, error: txError.message, slotTaken: true },
          { status: 409 }
        );
      }
      throw txError; // Re-throw for the outer catch
    }

    // Transaction succeeded — create notifications (non-critical, outside transaction)
    const allBookingIds = slotEntries.map((e) => e.bookingRef.id);

    // Build a human-readable summary for the notification
    const dateSummary = allDates.map((d) => `${d}: ${dateTimesMap[d].join(', ')}`).join(' | ');

    try {
      await addDoc(collection(db, 'notifications'), {
        userId: teacherId,
        type: 'booking_new',
        title: 'ახალი დაჯავშნა',
        message: `${studentName || 'Student'} - ${dateSummary}`,
        data: { bookingIds: allBookingIds, bookingId: allBookingIds[0] },
        read: false,
        createdAt: serverTimestamp(),
      });

      await addDoc(collection(db, 'notifications'), {
        userId: studentId,
        type: 'booking_confirmed',
        title: 'დაჯავშნა დადასტურებულია',
        message: `${resolvedTeacherName || 'Teacher'} - ${dateSummary}`,
        data: { bookingIds: allBookingIds, bookingId: allBookingIds[0] },
        read: false,
        createdAt: serverTimestamp(),
      });

      // Send FCM push notifications to both parties in parallel
      await Promise.all([
        sendPushNotification(teacherId, {
          title: 'ახალი დაჯავშნა',
          body: `${studentName || 'Student'} - ${dateSummary}`,
          data: { bookingId: allBookingIds[0], url: '/teacher/plans' },
        }),
        sendPushNotification(studentId, {
          title: 'დაჯავშნა დადასტურებულია',
          body: `${resolvedTeacherName || 'Teacher'} - ${dateSummary}`,
          data: { bookingId: allBookingIds[0], url: '/student/plans' },
        }),
      ]);
    } catch (notifyErr) {
      console.error('Notification error (booking still valid):', notifyErr);
    }

    return NextResponse.json({
      success: true,
      bookingId: allBookingIds[0],
      bookingIds: allBookingIds,
    });
  } catch (error) {
    console.error('Error creating booking:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// PUT - Update booking status (cancel, complete, no-show, reschedule)
export async function PUT(request) {
  try {
    // Verify the caller is authenticated
    const decodedToken = await verifyAuthToken(request);
    if (!decodedToken) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { bookingId, action, cancelTime, newDate, newTimes } = body;

    if (!bookingId || !action) {
      return NextResponse.json(
        { success: false, error: 'bookingId and action are required' },
        { status: 400 }
      );
    }

    const bookingRef = doc(db, 'bookings', bookingId);
    const bookingSnap = await getDoc(bookingRef);

    if (!bookingSnap.exists()) {
      return NextResponse.json({ success: false, error: 'Booking not found' }, { status: 404 });
    }

    const booking = bookingSnap.data();

    // Derive userId and userRole from the verified token, not from the request body
    const callerUid = decodedToken.uid;
    let userRole;
    let userId;
    if (callerUid === booking.studentId) {
      userRole = 'student';
      userId = callerUid;
    } else if (callerUid === booking.teacherId) {
      userRole = 'teacher';
      userId = callerUid;
    } else {
      return NextResponse.json(
        { success: false, error: 'You are not a participant in this booking' },
        { status: 403 }
      );
    }

    // Status validation: only allow actions on bookings in the right state
    if (action === 'cancel' || action === 'reschedule') {
      if (!ACTIONABLE_STATUSES.includes(booking.status)) {
        return NextResponse.json(
          { success: false, error: `Cannot ${action} a booking with status "${booking.status}"` },
          { status: 409 }
        );
      }
    }
    if (action === 'complete' || action === 'no-show') {
      if (booking.status !== 'confirmed') {
        return NextResponse.json(
          { success: false, error: `Cannot mark as ${action} — booking status is "${booking.status}"` },
          { status: 409 }
        );
      }
    }

    const batch = writeBatch(db);

    switch (action) {
      case 'cancel': {
        // Check cancellation policy (24 hours before)
        const timeToCheck = cancelTime || booking.times[0] || '09:00';
        const bookingDateTime = new Date(`${booking.date}T${timeToCheck}`);
        const now = new Date();
        const hoursUntilLesson = (bookingDateTime - now) / (1000 * 60 * 60);

        const canRefund = hoursUntilLesson >= 24;

        // Determine if we're cancelling a single time from a multi-slot booking
        const isPartialCancel = cancelTime && booking.times && booking.times.length > 1 && booking.times.includes(cancelTime);

        if (isPartialCancel) {
          // Remove only the specific time from the booking
          const remainingTimes = booking.times.filter((t) => t !== cancelTime);
          const pricePerSlot = booking.price || 40;
          const newTotalPrice = pricePerSlot * remainingTimes.length;

          batch.update(bookingRef, {
            times: remainingTimes,
            totalPrice: newTotalPrice,
            updatedAt: serverTimestamp(),
          });

          // Release only the cancelled slot
          const slotId = `${booking.teacherId}_${booking.date}_${cancelTime}`;
          const slotRef = doc(db, 'slots', slotId);
          batch.set(slotRef, {
            teacherId: booking.teacherId,
            date: booking.date,
            time: cancelTime,
            status: 'available',
            bookingId: null,
            updatedAt: serverTimestamp(),
          }, { merge: true });

          await batch.commit();

          // Create notification for partial cancellation
          const notifyUserId = userRole === 'student' ? booking.teacherId : booking.studentId;
          const notifyUserName = userRole === 'student' ? booking.studentName : booking.teacherName;

          await addDoc(collection(db, 'notifications'), {
            userId: notifyUserId,
            type: 'booking_cancelled',
            title: 'გაკვეთილი გაუქმდა',
            message: `${notifyUserName} - ${booking.date}, ${cancelTime}`,
            data: { bookingId, cancelledTime: cancelTime, refundEligible: canRefund },
            read: false,
            createdAt: serverTimestamp(),
          });

          return NextResponse.json({
            success: true,
            message: 'Single lesson cancelled',
            refundEligible: canRefund,
          });
        }

        // Full booking cancellation (single-slot booking or cancel all remaining)
        batch.update(bookingRef, {
          status: 'cancelled',
          cancelledAt: serverTimestamp(),
          cancelledBy: userId,
          cancelledByRole: userRole,
          refundEligible: canRefund,
          updatedAt: serverTimestamp(),
        });

        // Release all booked slots
        for (const time of booking.times || []) {
          const slotId = `${booking.teacherId}_${booking.date}_${time}`;
          const slotRef = doc(db, 'slots', slotId);
          batch.set(slotRef, {
            teacherId: booking.teacherId,
            date: booking.date,
            time,
            status: 'available',
            bookingId: null,
            updatedAt: serverTimestamp(),
          }, { merge: true });
        }

        // Update payment record to reflect cancellation
        try {
          const paymentQuery = query(
            collection(db, 'payments'),
            where('bookingId', '==', bookingId)
          );
          const paymentSnap = await getDocs(paymentQuery);
          for (const paymentDoc of paymentSnap.docs) {
            batch.update(paymentDoc.ref, {
              status: canRefund ? 'refunded' : 'cancelled',
              updatedAt: serverTimestamp(),
            });
          }
        } catch (payErr) {
          console.error('Payment update error (cancellation still valid):', payErr);
        }

        await batch.commit();

        // Create notifications
        const notifyUserId = userRole === 'student' ? booking.teacherId : booking.studentId;
        const notifyUserName = userRole === 'student' ? booking.studentName : booking.teacherName;

        await addDoc(collection(db, 'notifications'), {
          userId: notifyUserId,
          type: 'booking_cancelled',
          title: 'გაკვეთილი გაუქმდა',
          message: `${notifyUserName} - ${booking.date}, ${booking.times?.join(', ')}`,
          data: { bookingId, refundEligible: canRefund },
          read: false,
          createdAt: serverTimestamp(),
        });

        return NextResponse.json({
          success: true,
          message: 'Booking cancelled',
          refundEligible: canRefund,
        });
      }

      case 'complete': {
        batch.update(bookingRef, {
          status: 'completed',
          completedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        await batch.commit();

        // Notify student to leave review
        await addDoc(collection(db, 'notifications'), {
          userId: booking.studentId,
          type: 'lesson_completed',
          title: 'გაკვეთილი დასრულდა 🎓',
          message: `გილოცავთ! გაკვეთილი ${booking.teacherName}-თან დასრულდა. შეაფასეთ გაკვეთილი!`,
          data: { bookingId, teacherId: booking.teacherId, teacherName: booking.teacherName },
          read: false,
          createdAt: serverTimestamp(),
        });

        return NextResponse.json({ success: true, message: 'Booking marked as completed' });
      }

      case 'no-show': {
        batch.update(bookingRef, {
          status: 'no-show',
          markedNoShowAt: serverTimestamp(),
          markedNoShowBy: userId,
          updatedAt: serverTimestamp(),
        });

        await batch.commit();

        // Notify the other party
        const notifyUserId = userRole === 'teacher' ? booking.studentId : booking.teacherId;
        await addDoc(collection(db, 'notifications'), {
          userId: notifyUserId,
          type: 'booking_no_show',
          title: 'გაკვეთილი არ შედგა',
          message: `გაკვეთილი ${booking.date}-ზე მონიშნულია როგორც "გამოუცხადებელი"`,
          data: { bookingId },
          read: false,
          createdAt: serverTimestamp(),
        });

        return NextResponse.json({ success: true, message: 'Booking marked as no-show' });
      }

      case 'reschedule': {
        if (!newDate || !newTimes || newTimes.length === 0) {
          return NextResponse.json(
            { success: false, error: 'newDate and newTimes are required for reschedule' },
            { status: 400 }
          );
        }

        // Validate new date is at least tomorrow
        const minDate = getTomorrowDateString();
        if (newDate < minDate) {
          return NextResponse.json(
            { success: false, error: 'Reschedule date must be tomorrow or later' },
            { status: 400 }
          );
        }

        // Verify teacher availability for the new date/times
        const rescheduleAvailCheck = await checkTeacherAvailability(booking.teacherId, newDate, newTimes);
        if (!rescheduleAvailCheck.allowed) {
          return NextResponse.json(
            { success: false, error: rescheduleAvailCheck.reason },
            { status: 409 }
          );
        }

        const oldDate = booking.date;
        const oldTimes = booking.times;

        // Use a transaction to atomically check new slots, release old slots, and book new ones
        try {
          await runTransaction(db, async (transaction) => {
            // Step 1: READ — check all new slots are available
            const newSlotRefs = [];
            for (const time of newTimes) {
              const newSlotId = `${booking.teacherId}_${newDate}_${time}`;
              const newSlotRef = doc(db, 'slots', newSlotId);
              const newSlotSnap = await transaction.get(newSlotRef);

              if (newSlotSnap.exists()) {
                const slotStatus = newSlotSnap.data().status;
                if (slotStatus === 'booked' || slotStatus === 'unavailable') {
                  const err = new Error(`Slot ${time} on ${newDate} is ${slotStatus === 'booked' ? 'already booked' : 'unavailable'}`);
                  err.code = 'SLOT_TAKEN';
                  throw err;
                }
              }
              newSlotRefs.push({ ref: newSlotRef, time });
            }

            // Step 2: WRITE — release old slots
            for (const time of oldTimes || []) {
              const oldSlotId = `${booking.teacherId}_${oldDate}_${time}`;
              const oldSlotRef = doc(db, 'slots', oldSlotId);
              transaction.set(oldSlotRef, {
                teacherId: booking.teacherId,
                date: oldDate,
                time,
                status: 'available',
                bookingId: null,
                updatedAt: serverTimestamp(),
              }, { merge: true });
            }

            // Step 3: WRITE — book new slots
            for (const { ref, time } of newSlotRefs) {
              transaction.set(ref, {
                teacherId: booking.teacherId,
                date: newDate,
                time,
                status: 'booked',
                bookingId: bookingId,
                studentId: booking.studentId,
                updatedAt: serverTimestamp(),
              }, { merge: true });
            }

            // Step 4: WRITE — update booking with new date/times
            transaction.update(bookingRef, {
              date: newDate,
              times: newTimes,
              rescheduledFrom: { date: oldDate, times: oldTimes },
              rescheduledAt: serverTimestamp(),
              rescheduledBy: userId,
              updatedAt: serverTimestamp(),
            });
          });
        } catch (txError) {
          if (txError.code === 'SLOT_TAKEN') {
            return NextResponse.json(
              { success: false, error: txError.message, slotTaken: true },
              { status: 409 }
            );
          }
          throw txError;
        }

        // Notify other party (outside transaction — non-critical)
        const notifyUserId = userRole === 'student' ? booking.teacherId : booking.studentId;
        await addDoc(collection(db, 'notifications'), {
          userId: notifyUserId,
          type: 'booking_rescheduled',
          title: 'გაკვეთილი გადაიდო',
          message: `გაკვეთილი გადაიდო: ${oldDate} → ${newDate}, ${newTimes.join(', ')}`,
          data: { bookingId, oldDate, newDate, newTimes },
          read: false,
          createdAt: serverTimestamp(),
        });

        return NextResponse.json({
          success: true,
          message: 'Booking rescheduled',
          newDate,
          newTimes,
        });
      }

      case 'confirm': {
        batch.update(bookingRef, {
          status: 'confirmed',
          confirmedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        await batch.commit();

        await addDoc(collection(db, 'notifications'), {
          userId: booking.studentId,
          type: 'booking_confirmed',
          title: 'გაკვეთილი დადასტურდა',
          message: `${booking.teacherName} - ${booking.date}, ${booking.times?.join(', ')}`,
          data: { bookingId },
          read: false,
          createdAt: serverTimestamp(),
        });

        return NextResponse.json({ success: true, message: 'Booking confirmed' });
      }

      default:
        return NextResponse.json(
          { success: false, error: `Unknown action: ${action}` },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Error updating booking:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
