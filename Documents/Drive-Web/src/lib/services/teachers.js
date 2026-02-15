import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  serverTimestamp,
  orderBy,
} from 'firebase/firestore';
import { db } from '../firebase';

const COLLECTION = 'teachers';

// Get teacher by ID
export async function getTeacherById(teacherId) {
  const docRef = doc(db, COLLECTION, teacherId);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() };
  }
  return null;
}

// Get all approved teachers
export async function getAllTeachers() {
  const q = query(
    collection(db, COLLECTION),
    where('isApproved', '==', true)
  );
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}

// Get teachers by city
export async function getTeachersByCity(city) {
  const q = query(
    collection(db, COLLECTION),
    where('isApproved', '==', true),
    where('city', '==', city)
  );
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}

// Get teachers by class type
export async function getTeachersByClassType(classType) {
  const q = query(
    collection(db, COLLECTION),
    where('isApproved', '==', true),
    where('classTypes', 'array-contains', classType)
  );
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}

// Get teachers by gear type
export async function getTeachersByGear(gear) {
  const q = query(
    collection(db, COLLECTION),
    where('isApproved', '==', true),
    where('gears', 'array-contains', gear)
  );
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}

// Filter teachers by multiple criteria
export async function filterTeachers({ city, classType, gear }) {
  let teachers = await getAllTeachers();

  if (city) {
    teachers = teachers.filter((t) => t.city === city);
  }
  if (classType) {
    teachers = teachers.filter((t) => t.classTypes?.includes(classType));
  }
  if (gear) {
    teachers = teachers.filter((t) => t.gears?.includes(gear));
  }

  return teachers;
}

// Update teacher profile
export async function updateTeacher(teacherId, data) {
  const docRef = doc(db, COLLECTION, teacherId);
  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
  return { id: teacherId, ...data };
}

// Update teacher availability status
export async function setTeacherAvailability(teacherId, isAvailable) {
  const docRef = doc(db, COLLECTION, teacherId);
  await updateDoc(docRef, {
    isAvailable,
    updatedAt: serverTimestamp(),
  });
}

// Update teacher rating
export async function updateTeacherRating(teacherId, newRating, totalReviews) {
  const docRef = doc(db, COLLECTION, teacherId);
  await updateDoc(docRef, {
    rating: `${newRating.toFixed(1)}(${totalReviews})`,
    updatedAt: serverTimestamp(),
  });
}
