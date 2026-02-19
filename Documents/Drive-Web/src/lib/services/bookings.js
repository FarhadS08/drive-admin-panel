import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  getDocs,
  serverTimestamp,
  orderBy,
  addDoc,
  runTransaction,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase';
import { releaseSlots } from './slots';

const COLLECTION = 'bookings';

// Booking status enum
export const BookingStatus = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

// Get booking by ID
export async function getBookingById(bookingId) {
  const docRef = doc(db, COLLECTION, bookingId);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() };
  }
  return null;
}

// Get bookings for a student
export async function getStudentBookings(studentId) {
  const q = query(
    collection(db, COLLECTION),
    where('studentId', '==', studentId),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}

// Get bookings for a teacher
export async function getTeacherBookings(teacherId) {
  const q = query(
    collection(db, COLLECTION),
    where('teacherId', '==', teacherId),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}

// Format date as YYYY-MM-DD in local timezone (not UTC)
function toLocalDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Get upcoming bookings for a student
export async function getUpcomingStudentBookings(studentId) {
  const today = toLocalDateString(new Date());
  const q = query(
    collection(db, COLLECTION),
    where('studentId', '==', studentId),
    where('date', '>=', today),
    orderBy('date', 'asc')
  );
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}

// Get upcoming bookings for a teacher
export async function getUpcomingTeacherBookings(teacherId) {
  const today = toLocalDateString(new Date());
  const q = query(
    collection(db, COLLECTION),
    where('teacherId', '==', teacherId),
    where('date', '>=', today),
    orderBy('date', 'asc')
  );
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}

// Get past bookings (completed lessons)
export async function getPastBookings(userId, role = 'student') {
  const field = role === 'student' ? 'studentId' : 'teacherId';
  const q = query(
    collection(db, COLLECTION),
    where(field, '==', userId),
    where('status', '==', BookingStatus.COMPLETED),
    orderBy('date', 'desc')
  );
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}

// Create individual bookings per time slot (with transaction to prevent double-booking)
// Each time slot gets its own booking document so students can cancel/reschedule individually.
export async function createBooking({
  studentId,
  studentName,
  teacherId,
  teacherName,
  date,
  times,
  classType,
  gear,
  city,
  price,
}) {
  const perSlotPrice = price || 40;

  // Pre-create one booking ref per time slot
  const bookingRefs = times.map(() => doc(collection(db, COLLECTION)));

  await runTransaction(db, async (transaction) => {
    // Step 1: READ — check all slots are available
    const slotRefs = [];
    for (const time of times) {
      const slotId = `${teacherId}_${date}_${time}`;
      const slotRef = doc(db, 'slots', slotId);
      const slotSnap = await transaction.get(slotRef);

      if (slotSnap.exists() && slotSnap.data().status === 'booked') {
        const err = new Error(`Slot ${time} is already booked`);
        err.code = 'SLOT_TAKEN';
        throw err;
      }
      slotRefs.push({ ref: slotRef, time });
    }

    // Step 2: WRITE — create one booking per time slot + mark slots as booked
    for (let i = 0; i < slotRefs.length; i++) {
      const { ref: slotRef, time } = slotRefs[i];
      const bookingRef = bookingRefs[i];

      transaction.set(bookingRef, {
        studentId,
        studentName: studentName || 'Student',
        teacherId,
        teacherName: teacherName || 'Teacher',
        date,
        times: [time],
        classType: classType || 'city',
        gear: gear || 'manual',
        city: city || '',
        price: perSlotPrice,
        totalPrice: perSlotPrice,
        status: BookingStatus.CONFIRMED,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      transaction.set(slotRef, {
        teacherId,
        date,
        time,
        status: 'booked',
        bookingId: bookingRef.id,
        studentId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  });

  return {
    ids: bookingRefs.map((r) => r.id),
    id: bookingRefs[0].id,
  };
}

// Confirm a booking (after payment)
export async function confirmBooking(bookingId) {
  const docRef = doc(db, COLLECTION, bookingId);
  await updateDoc(docRef, {
    status: BookingStatus.CONFIRMED,
    confirmedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

// Complete a booking (after lesson is done)
export async function completeBooking(bookingId) {
  const docRef = doc(db, COLLECTION, bookingId);
  await updateDoc(docRef, {
    status: BookingStatus.COMPLETED,
    completedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

// Cancel a booking (atomic: booking status + slot release in one batch)
export async function cancelBooking(bookingId) {
  const booking = await getBookingById(bookingId);
  if (!booking) throw new Error('Booking not found');

  const batch = writeBatch(db);

  // Update booking status
  const bookingRef = doc(db, COLLECTION, bookingId);
  batch.update(bookingRef, {
    status: BookingStatus.CANCELLED,
    cancelledAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // Release the slots in the same batch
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

  await batch.commit();
}

// Delete a booking (admin only)
export async function deleteBooking(bookingId) {
  const booking = await getBookingById(bookingId);
  if (booking) {
    await releaseSlots(booking.teacherId, booking.date, booking.times);
  }

  const docRef = doc(db, COLLECTION, bookingId);
  await deleteDoc(docRef);
}

// Get booking statistics for a teacher
export async function getTeacherBookingStats(teacherId) {
  const bookings = await getTeacherBookings(teacherId);

  const totalRevenue = bookings
    .filter((b) => b.status === BookingStatus.COMPLETED)
    .reduce((sum, b) => sum + (b.totalPrice || 0), 0);

  const totalLessons = bookings.filter((b) => b.status === BookingStatus.COMPLETED).length;
  const pendingLessons = bookings.filter((b) => b.status === BookingStatus.CONFIRMED).length;

  return {
    totalRevenue,
    totalLessons,
    pendingLessons,
    totalBookings: bookings.length,
  };
}
