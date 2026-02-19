import { NextResponse } from 'next/server';
import { collection, query, where, getDocs, doc, getDoc, setDoc, deleteDoc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { verifyAuthToken } from '@/lib/authVerify';
import { DEFAULT_TIMES } from '@/lib/constants';

export const dynamic = 'force-dynamic';

// GET available slots for a teacher on a specific date
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const teacherId = searchParams.get('teacherId');
  const date = searchParams.get('date');

  if (!teacherId || !date) {
    return NextResponse.json(
      { success: false, error: 'teacherId and date are required' },
      { status: 400 }
    );
  }

  try {
    // Verify teacher is active (isAvailable and isWorking)
    const teacherDoc = await getDoc(doc(db, 'users', teacherId));
    if (teacherDoc.exists()) {
      const t = teacherDoc.data();
      if (t.isAvailable === false || t.isWorking === false) {
        return NextResponse.json({
          success: true,
          source: 'teacher_inactive',
          availableTimes: [],
          isUnavailable: true,
        });
      }
    }

    // Check teacher's custom availability first
    const availabilityQuery = query(
      collection(db, 'teacherAvailability'),
      where('teacherId', '==', teacherId),
      where('date', '==', date)
    );
    const availabilitySnap = await getDocs(availabilityQuery);

    let availableTimes = DEFAULT_TIMES;

    // If teacher has custom availability for this date
    if (!availabilitySnap.empty) {
      const availability = availabilitySnap.docs[0].data();
      if (availability.isUnavailable) {
        // Teacher marked this day as unavailable
        return NextResponse.json({
          success: true,
          source: 'custom',
          availableTimes: [],
          isUnavailable: true,
        });
      }
      if (availability.times && availability.times.length > 0) {
        availableTimes = availability.times;
      }
    }

    // Now check which slots are already booked
    const slotsQuery = query(
      collection(db, 'slots'),
      where('teacherId', '==', teacherId),
      where('date', '==', date)
    );
    const slotsSnap = await getDocs(slotsQuery);

    const bookedTimes = new Set();
    const unavailableTimes = new Set();
    slotsSnap.docs.forEach((doc) => {
      const data = doc.data();
      if (data.status === 'booked') {
        bookedTimes.add(data.time);
      } else if (data.status === 'unavailable') {
        unavailableTimes.add(data.time);
      }
    });

    // Filter out booked and unavailable times
    const finalAvailableTimes = availableTimes.filter((time) => !bookedTimes.has(time) && !unavailableTimes.has(time));

    return NextResponse.json({
      success: true,
      source: 'firebase',
      availableTimes: finalAvailableTimes,
      allTimes: availableTimes,
      bookedTimes: Array.from(bookedTimes),
    });
  } catch (error) {
    console.error('Error fetching slots:', error);
    return NextResponse.json({
      success: false,
      error: error.message,
    }, { status: 500 });
  }
}

// POST - Set teacher availability for a specific date
export async function POST(request) {
  try {
    // Verify the caller is authenticated and is the teacher
    const decodedToken = await verifyAuthToken(request);
    if (!decodedToken) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { teacherId, date, times, isUnavailable } = body;

    if (!teacherId || !date) {
      return NextResponse.json(
        { success: false, error: 'teacherId and date are required' },
        { status: 400 }
      );
    }

    // Only allow teachers to modify their own availability
    if (decodedToken.uid !== teacherId) {
      return NextResponse.json(
        { success: false, error: 'You can only modify your own availability' },
        { status: 403 }
      );
    }

    const availabilityId = `${teacherId}_${date}`;
    const availabilityRef = doc(db, 'teacherAvailability', availabilityId);

    if (isUnavailable) {
      // Prevent marking unavailable if booked slots exist for this day
      const bookedSlotsQuery = query(
        collection(db, 'slots'),
        where('teacherId', '==', teacherId),
        where('date', '==', date),
        where('status', '==', 'booked')
      );
      const bookedSnap = await getDocs(bookedSlotsQuery);
      if (!bookedSnap.empty) {
        return NextResponse.json(
          { success: false, error: 'Cannot mark day as unavailable — there are active bookings on this date' },
          { status: 409 }
        );
      }

      // Mark entire day as unavailable
      await setDoc(availabilityRef, {
        teacherId,
        date,
        isUnavailable: true,
        times: [],
        updatedAt: serverTimestamp(),
      });
    } else {
      // Before setting custom times, ensure we don't remove hours that have active bookings
      const requestedTimes = times || DEFAULT_TIMES;
      const bookedSlotsQuery = query(
        collection(db, 'slots'),
        where('teacherId', '==', teacherId),
        where('date', '==', date),
        where('status', '==', 'booked')
      );
      const bookedSnap = await getDocs(bookedSlotsQuery);
      const bookedTimes = bookedSnap.docs.map((d) => d.data().time);
      const missingBookedTimes = bookedTimes.filter((t) => !requestedTimes.includes(t));

      if (missingBookedTimes.length > 0) {
        return NextResponse.json(
          { success: false, error: `Cannot remove times with active bookings: ${missingBookedTimes.join(', ')}` },
          { status: 409 }
        );
      }

      // Set custom available times
      await setDoc(availabilityRef, {
        teacherId,
        date,
        isUnavailable: false,
        times: requestedTimes,
        updatedAt: serverTimestamp(),
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Availability updated',
      availabilityId,
    });
  } catch (error) {
    console.error('Error setting availability:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// PUT - Update slot status (book/cancel)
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
    const { teacherId, date, time, status, bookingId } = body;

    if (!teacherId || !date || !time) {
      return NextResponse.json(
        { success: false, error: 'teacherId, date, and time are required' },
        { status: 400 }
      );
    }

    // Only allow the teacher to modify their own slots
    if (decodedToken.uid !== teacherId) {
      return NextResponse.json(
        { success: false, error: 'You can only modify your own slots' },
        { status: 403 }
      );
    }

    const slotId = `${teacherId}_${date}_${time}`;
    const slotRef = doc(db, 'slots', slotId);

    await setDoc(slotRef, {
      teacherId: teacherId,
      date,
      time,
      status: status || 'available',
      bookingId: bookingId || null,
      updatedAt: serverTimestamp(),
    }, { merge: true });

    return NextResponse.json({
      success: true,
      message: 'Slot updated',
      slotId,
    });
  } catch (error) {
    console.error('Error updating slot:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// DELETE - Remove custom availability (revert to default)
export async function DELETE(request) {
  try {
    // Verify the caller is authenticated
    const decodedToken = await verifyAuthToken(request);
    if (!decodedToken) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const teacherId = searchParams.get('teacherId');
    const date = searchParams.get('date');

    if (!teacherId || !date) {
      return NextResponse.json(
        { success: false, error: 'teacherId and date are required' },
        { status: 400 }
      );
    }

    // Only allow teachers to modify their own availability
    if (decodedToken.uid !== teacherId) {
      return NextResponse.json(
        { success: false, error: 'You can only modify your own availability' },
        { status: 403 }
      );
    }

    const availabilityId = `${teacherId}_${date}`;
    await deleteDoc(doc(db, 'teacherAvailability', availabilityId));

    return NextResponse.json({
      success: true,
      message: 'Custom availability removed, reverting to defaults',
    });
  } catch (error) {
    console.error('Error deleting availability:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
