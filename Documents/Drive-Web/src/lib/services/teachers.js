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
  // Query by approvalStatus (new field) with fallback for legacy data
  const q1 = query(
    collection(db, COLLECTION),
    where('approvalStatus', '==', 'approved')
  );
  const q2 = query(
    collection(db, COLLECTION),
    where('isApproved', '==', true)
  );

  const [snap1, snap2] = await Promise.all([getDocs(q1), getDocs(q2)]);

  // Merge results, deduplicating by ID
  const seen = new Set();
  const results = [];
  for (const docSnap of [...snap1.docs, ...snap2.docs]) {
    if (!seen.has(docSnap.id)) {
      seen.add(docSnap.id);
      results.push({ id: docSnap.id, ...docSnap.data() });
    }
  }
  return results;
}

// Get teachers by city
export async function getTeachersByCity(city) {
  // Use getAllTeachers and filter by city to support both approval fields
  const teachers = await getAllTeachers();
  return teachers.filter((t) => t.city === city);
}

// Get teachers by class type
export async function getTeachersByClassType(classType) {
  const teachers = await getAllTeachers();
  return teachers.filter((t) => t.classTypes?.includes(classType));
}

// Get teachers by gear type
export async function getTeachersByGear(gear) {
  const teachers = await getAllTeachers();
  return teachers.filter((t) => t.gears?.includes(gear));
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
