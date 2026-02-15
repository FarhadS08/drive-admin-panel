import {
  doc,
  collection,
  writeBatch,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '@/lib/firebase';

function ensureDb() {
  if (!db) {
    throw new Error('Firebase is not initialized. Check your environment variables.');
  }
}

/**
 * Create a booking and its associated time slots atomically.
 *
 * Uses batch.set() for both the booking document and each slot document
 * because these are new documents that do not exist yet. Using
 * batch.update() would fail with a "not-found" error since update
 * requires the document to already exist.
 */
export async function createBooking({ teacherId, studentId, studentName, date, slots, classType, gear, city, price }) {
  ensureDb();

  const batch = writeBatch(db);

  // Create the booking document
  const bookingRef = doc(collection(db, 'bookings'));
  batch.set(bookingRef, {
    teacherId,
    studentId,
    studentName,
    date,
    times: slots,
    classType,
    gear,
    city,
    totalPrice: price,
    status: 'confirmed',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // Create a slot document for each booked time slot.
  // batch.set() is required here — batch.update() would throw because
  // the slot documents don't exist yet (we're creating them, not updating).
  for (const slot of slots) {
    const time = slot.split('-')[0]; // "09:00-10:00" -> "09:00"
    const slotId = `${teacherId}_${date}_${time}`;
    const slotRef = doc(db, 'slots', slotId);
    batch.set(slotRef, {
      bookingId: bookingRef.id,
      teacherId,
      studentId,
      date,
      time,
      status: 'booked',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  await batch.commit();

  return { success: true, bookingId: bookingRef.id };
}
