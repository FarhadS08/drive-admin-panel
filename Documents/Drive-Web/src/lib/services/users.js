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
} from 'firebase/firestore';
import { db } from '../firebase';

const COLLECTION = 'users';

// Get user by ID
export async function getUserById(userId) {
  const docRef = doc(db, COLLECTION, userId);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() };
  }
  return null;
}

// Get user by email
export async function getUserByEmail(email) {
  const q = query(collection(db, COLLECTION), where('email', '==', email));
  const snapshot = await getDocs(q);

  if (!snapshot.empty) {
    const doc = snapshot.docs[0];
    return { id: doc.id, ...doc.data() };
  }
  return null;
}

// Get user by phone
export async function getUserByPhone(phone) {
  const q = query(collection(db, COLLECTION), where('phone', '==', phone));
  const snapshot = await getDocs(q);

  if (!snapshot.empty) {
    const doc = snapshot.docs[0];
    return { id: doc.id, ...doc.data() };
  }
  return null;
}

// Create user
export async function createUser(userId, data) {
  const docRef = doc(db, COLLECTION, userId);
  await setDoc(docRef, {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return { id: userId, ...data };
}

// Update user
export async function updateUser(userId, data) {
  const docRef = doc(db, COLLECTION, userId);
  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
  return { id: userId, ...data };
}

// Get all users by role
export async function getUsersByRole(role) {
  const q = query(collection(db, COLLECTION), where('role', '==', role));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}
