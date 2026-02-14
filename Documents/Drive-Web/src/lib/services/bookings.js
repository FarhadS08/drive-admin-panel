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
} from 'firebase/firestore';
import { db } from '../firebase';
import { bookSlots, releaseSlots } from './slots';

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

// Get upcoming bookings for a student
export async function getUpcomingStudentBookings(studentId) {
  const today = new Date().toISOString().split('T')[0];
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
  const today = new Date().toISOString().split('T')[0];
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

// Create a new booking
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
  totalPrice,
}) {
  const bookingData = {
    studentId,
    studentName,
    teacherId,
    teacherName,
    date,
    times, // Array of time strings like ['09:00', '10:00']
    classType,
    gear,
    city,
    price, // Price per slot
    totalPrice, // Total price for all slots
    status: BookingStatus.PENDING,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, COLLECTION), bookingData);

  // Book the slots
  await bookSlots(teacherId, date, times, docRef.id);

  return { id: docRef.id, ...bookingData };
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

// Cancel a booking
export async function cancelBooking(bookingId) {
  const booking = await getBookingById(bookingId);
  if (!booking) throw new Error('Booking not found');

  const docRef = doc(db, COLLECTION, bookingId);
  await updateDoc(docRef, {
    status: BookingStatus.CANCELLED,
    cancelledAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // Release the slots
  await releaseSlots(booking.teacherId, booking.date, booking.times);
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
