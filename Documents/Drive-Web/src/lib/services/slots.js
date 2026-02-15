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
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase';

const COLLECTION = 'slots';

// Slot status enum
export const SlotStatus = {
  AVAILABLE: 'available',
  BOOKED: 'booked',
  UNAVAILABLE: 'unavailable',
};

// Get slot by ID
export async function getSlotById(slotId) {
  const docRef = doc(db, COLLECTION, slotId);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() };
  }
  return null;
}

// Get slots for an instructor on a specific date
export async function getTeacherSlots(teacherId, date) {
  const q = query(
    collection(db, COLLECTION),
    where('teacherId', '==', teacherId),
    where('date', '==', date),
    orderBy('time')
  );
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}

// Get available slots for an instructor on a date
export async function getAvailableSlots(teacherId, date) {
  const q = query(
    collection(db, COLLECTION),
    where('teacherId', '==', teacherId),
    where('date', '==', date),
    where('status', '==', SlotStatus.AVAILABLE)
  );
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}

// Create a slot
export async function createSlot(data) {
  const slotId = `${data.teacherId}_${data.date}_${data.time}`;
  const docRef = doc(db, COLLECTION, slotId);

  await setDoc(docRef, {
    ...data,
    status: data.status || SlotStatus.AVAILABLE,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return { id: slotId, ...data };
}

// Create multiple slots (batch)
export async function createSlotsBatch(teacherId, date, times) {
  const batch = writeBatch(db);
  const slots = [];

  for (const time of times) {
    const slotId = `${teacherId}_${date}_${time}`;
    const docRef = doc(db, COLLECTION, slotId);
    const slotData = {
      teacherId,
      date,
      time,
      status: SlotStatus.AVAILABLE,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    batch.set(docRef, slotData);
    slots.push({ id: slotId, ...slotData });
  }

  await batch.commit();
  return slots;
}

// Update slot status
export async function updateSlotStatus(slotId, status, bookingId = null) {
  const docRef = doc(db, COLLECTION, slotId);
  const updateData = {
    status,
    updatedAt: serverTimestamp(),
  };

  if (bookingId) {
    updateData.bookingId = bookingId;
  }

  await updateDoc(docRef, updateData);
}

// Book multiple slots (used during booking creation)
export async function bookSlots(teacherId, date, times, bookingId) {
  const batch = writeBatch(db);

  for (const time of times) {
    const slotId = `${teacherId}_${date}_${time}`;
    const docRef = doc(db, COLLECTION, slotId);

    batch.set(docRef, {
      teacherId,
      date,
      time,
      status: SlotStatus.BOOKED,
      bookingId,
      updatedAt: serverTimestamp(),
    }, { merge: true });
  }

  await batch.commit();
}

// Release slots (used when cancelling a booking)
export async function releaseSlots(teacherId, date, times) {
  const batch = writeBatch(db);

  for (const time of times) {
    const slotId = `${teacherId}_${date}_${time}`;
    const docRef = doc(db, COLLECTION, slotId);

    batch.set(docRef, {
      teacherId,
      date,
      time,
      status: SlotStatus.AVAILABLE,
      bookingId: null,
      updatedAt: serverTimestamp(),
    }, { merge: true });
  }

  await batch.commit();
}

// Delete slot
export async function deleteSlot(slotId) {
  const docRef = doc(db, COLLECTION, slotId);
  await deleteDoc(docRef);
}

// Generate default time slots for a day
export function generateDefaultTimeSlots() {
  return ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'];
}

// Initialize slots for an instructor for the next N days
export async function initializeTeacherSlots(teacherId, daysAhead = 7) {
  const times = generateDefaultTimeSlots();
  const today = new Date();

  for (let i = 0; i < daysAhead; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() + i);
    const dateStr = date.toISOString().split('T')[0]; // YYYY-MM-DD

    await createSlotsBatch(teacherId, dateStr, times);
  }
}
