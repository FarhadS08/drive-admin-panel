'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { getMessaging, getToken, isSupported } from 'firebase/messaging';
import { auth, db } from './firebase';

const AuthContext = createContext({});

/**
 * Normalize a raw Firestore user document into a consistent shape.
 * Handles field name variations (firstName/firstname, Name/name, etc.)
 * and resolves approvalStatus from legacy fields (isApproved, status).
 */
function normalizeUserDoc(raw, firebaseUser) {
  let approvalStatus = raw.approvalStatus || null;
  if (raw.isApproved === true) {
    approvalStatus = 'approved';
  } else if (approvalStatus === 'approved') {
    // explicit approvalStatus takes precedence
  } else if (approvalStatus === 'rejected' || raw.status === 'rejected') {
    approvalStatus = 'rejected';
  } else {
    approvalStatus = (raw.type === 'teacher' || raw.role === 'teacher') ? 'pending' : null;
  }

  return {
    ...raw,
    name: raw.name || raw.Name || raw.displayName || `${raw.firstName || raw.firstname || ''} ${raw.lastName || raw.lastname || ''}`.trim() || firebaseUser?.displayName || null,
    email: raw.email || raw.Email || firebaseUser?.email || null,
    phone: raw.phone || raw.Phone || raw.phoneNumber || null,
    city: raw.city || raw.City || null,
    type: raw.type || raw.role || null,
    approvalStatus,
  };
}

async function registerFcmToken(userId) {
  try {
    const supported = await isSupported();
    if (!supported) return;

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return;

    const messaging = getMessaging();
    const token = await getToken(messaging, {
      vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
    });
    if (!token) return;

    await updateDoc(doc(db, 'users', userId), {
      fcmToken: token,
      fcmTokenUpdatedAt: new Date().toISOString(),
    });
  } catch {
    // Non-fatal — push notifications simply won't work for this session
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        // Fetch user profile from Firestore
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (userDoc.exists()) {
          setUserProfile(normalizeUserDoc(userDoc.data(), firebaseUser));
        }
        // If doc doesn't exist yet (e.g. during registration), userProfile
        // stays null. The contract page calls refreshProfile() after writing
        // the Firestore docs to resolve this.

        // Request notification permission and save FCM token
        registerFcmToken(firebaseUser.uid);
      } else {
        setUser(null);
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Re-fetch the user profile from Firestore.
  // Call this after registration or any external Firestore write to sync
  // the context state with the latest data.
  const refreshProfile = useCallback(async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
    if (userDoc.exists()) {
      setUser(currentUser);
      setUserProfile(normalizeUserDoc(userDoc.data(), currentUser));
    }
  }, []);

  // Register a new student
  const registerStudent = async ({ name, email, password, phone }) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const { uid } = userCredential.user;

    await updateProfile(userCredential.user, { displayName: name });

    const userData = {
      uid,
      name,
      email,
      phone,
      type: 'student',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(doc(db, 'users', uid), userData);
    setUserProfile(normalizeUserDoc(userData, userCredential.user));

    return userCredential.user;
  };

  // Register a new teacher
  const registerTeacher = async ({
    firstName,
    lastName,
    phone,
    personalId,
    birthDate,
    carBrand,
    carModel,
    carType,
    teachingType,
    streetAddress,
    lessonDuration,
    fieldPrice,
    cityPrice,
    password,
    email,
    city,
    photoURL,
  }) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const { uid } = userCredential.user;

    const displayName = `${firstName} ${lastName}`;
    await updateProfile(userCredential.user, { displayName, photoURL });

    // Create user document
    const userData = {
      uid,
      name: displayName,
      firstName,
      lastName,
      email,
      phone,
      type: 'teacher',
      approvalStatus: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(doc(db, 'users', uid), userData);

    // Create teacher/instructor profile
    const teacherData = {
      uid,
      name: displayName,
      firstName,
      lastName,
      email,
      phone,
      personalId,
      birthDate,
      carBrand,
      carModel,
      carType,
      teachingType: teachingType || 'field',
      streetAddress: streetAddress || '',
      lessonDuration: parseInt(lessonDuration) || 45,
      fieldPrice: parseFloat(fieldPrice) || 0,
      cityPrice: parseFloat(cityPrice) || 0,
      city,
      photoURL: photoURL || null,
      rating: '5.0(0)',
      about: '',
      gears: ['manual', 'automatic'],
      classTypes: ['city', 'training'],
      approvalStatus: 'pending',
      isApproved: false, // Legacy field for backward compatibility
      isAvailable: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(doc(db, 'teachers', uid), teacherData);
    await setDoc(doc(db, 'instructors', uid), teacherData);

    // Set complete teacher profile with normalization
    // Merge userData (from users collection) with teacherData (from teachers collection)
    // to ensure userProfile has all necessary fields
    const completeProfile = {
      ...userData,
      ...teacherData,
      // Ensure basic user fields take precedence for consistency
      uid,
      type: 'teacher',
      name: displayName,
      email,
      approvalStatus: 'pending',
    };
    setUserProfile(normalizeUserDoc(completeProfile, userCredential.user));

    return userCredential.user;
  };

  // Sign in with email and password
  const signIn = async (email, password) => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));
    if (userDoc.exists()) {
      setUserProfile(normalizeUserDoc(userDoc.data(), userCredential.user));
    }
    return userCredential.user;
  };

  // Sign in with phone (converts phone to synthetic email, then signs in)
  const signInWithPhone = async (phone, password) => {
    // Normalize: strip non-digits and remove +995 prefix
    let digits = phone.replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('995')) {
      digits = digits.slice(3);
    }
    // Accept 9-digit phone numbers OR 11-digit personal IDs (used for bulk-registered teachers)
    if (digits.length !== 9 && digits.length !== 11) {
      throw new Error('შეიყვანეთ ტელეფონის ნომერი ან პირადი ნომერი');
    }
    const emailFromPhone = `${digits}@drivenet.ge`;
    return signIn(emailFromPhone, password);
  };

  // Sign out
  const signOut = async () => {
    await firebaseSignOut(auth);
    setUser(null);
    setUserProfile(null);
  };

  // Reset password
  const resetPassword = async (email) => {
    return sendPasswordResetEmail(auth, email);
  };

  // Update user profile
  const updateUserProfile = async (data) => {
    if (!user) throw new Error('No user logged in');

    await setDoc(doc(db, 'users', user.uid), {
      ...userProfile,
      ...data,
      updatedAt: serverTimestamp(),
    }, { merge: true });

    setUserProfile((prev) => ({ ...prev, ...data }));
  };

  const isTeacher = userProfile?.type === 'teacher';
  const isStudent = userProfile?.type === 'student';

  const value = {
    user,
    userProfile,
    userData: userProfile, // Alias for components that use userData
    loading,
    isTeacher,
    isStudent,
    registerStudent,
    registerTeacher,
    signIn,
    signInWithPhone,
    signOut,
    resetPassword,
    updateUserProfile,
    refreshProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
