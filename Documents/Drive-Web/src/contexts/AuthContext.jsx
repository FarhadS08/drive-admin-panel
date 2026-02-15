"use client";

import { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signOut as firebaseSignOut
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);

        // Fetch user data from Firestore
        try {
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const userDoc = await getDoc(userDocRef);

          if (userDoc.exists()) {
            const raw = userDoc.data();
            // Normalize approvalStatus: isApproved=true always means approved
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
            setUserData({ ...raw, approvalStatus });
          }
        } catch (error) {
          console.error('Error fetching user data:', error);
        }
      } else {
        setUser(null);
        setUserData(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signOut = async () => {
    try {
      if (auth) {
        await firebaseSignOut(auth);
      }
      setUser(null);
      setUserData(null);
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  };

  const isTeacher = userData?.type === 'teacher';
  const isStudent = userData?.type === 'student';

  const value = {
    user,
    userData,
    loading,
    signOut,
    isTeacher,
    isStudent,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
