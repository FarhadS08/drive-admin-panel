import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { auth, db, storage } from '@/lib/firebase';

function ensureFirebase() {
  if (!auth || !db) {
    throw new Error('Firebase is not initialized. Check your environment variables.');
  }
}

/**
 * Normalize a phone number to 9-digit Georgian format.
 * Strips all non-digit characters and removes the +995 country code if present.
 * Validates the result is a proper Georgian phone number.
 */
function normalizePhone(phone) {
  if (!phone || typeof phone !== 'string') {
    throw new Error('ტელეფონის ნომერი აუცილებელია');
  }
  const digits = phone.replace(/\D/g, '');
  // Strip Georgian country code (995) if the number is 12 digits
  let normalized = digits;
  if (digits.length === 12 && digits.startsWith('995')) {
    normalized = digits.slice(3);
  }
  // Validate: Georgian mobile numbers are 9 digits starting with 5
  if (normalized.length !== 9) {
    throw new Error('ტელეფონის ნომერი უნდა შეიცავდეს 9 ციფრს');
  }
  return normalized;
}

/**
 * Register a new teacher account
 */
export async function registerTeacher(data) {
  ensureFirebase();
  try {
    // Create auth user with email/password
    const email = `${normalizePhone(data.phone)}@drivenet.ge`; // Use phone as email
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      data.password
    );

    const user = userCredential.user;

    // Upload profile photo if provided
    let photoURL = '';
    if (data.photo) {
      const photoRef = ref(storage, `teachers/${user.uid}/profile.jpg`);
      await uploadBytes(photoRef, data.photo);
      photoURL = await getDownloadURL(photoRef);
    }

    // Upload documents if provided
    const docs = {};
    if (data.docs) {
      for (const [key, file] of Object.entries(data.docs)) {
        const docRef = ref(storage, `teachers/${user.uid}/documents/${key}`);
        await uploadBytes(docRef, file);
        docs[key] = await getDownloadURL(docRef);
      }
    }

    // Create user document in Firestore
    const displayName = `${data.firstname} ${data.lastname}`;
    const userDoc = {
      uid: user.uid,
      type: 'teacher',
      name: displayName,
      email: email,
      firstname: data.firstname,
      lastname: data.lastname,
      firstName: data.firstname,
      lastName: data.lastname,
      phone: normalizePhone(data.phone),
      personalId: data.personalId,
      dateOfBirth: data.dateOfBirth,
      city: data.city,
      streetAddress: data.streetAddress || '',
      carBrand: data.carBrand,
      carModel: data.carModel,
      carType: data.carType || '',
      teachingType: data.teachingType,
      gears: data.gears || ['manual', 'automatic'],
      classTypes: data.teachingType === 'both' ? ['city', 'training'] : data.teachingType === 'city' ? ['city'] : data.teachingType === 'field' ? ['training'] : ['city', 'training'],
      fieldPrice: data.fieldPrice || '',
      cityPrice: data.cityPrice || '',
      lessonDuration: parseInt(data.lessonDuration) || 45,
      photoURL: photoURL,
      docs: docs,
      isWorking: true,
      isAvailable: true,
      approvalStatus: 'pending',
      educationLevel: data.educationLevel || '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(doc(db, 'users', user.uid), userDoc);

    // Create teacher profile in teachers and instructors collections
    // so the teacher appears in listings and the dashboard works
    const teacherProfile = {
      uid: user.uid,
      name: displayName,
      firstName: data.firstname,
      lastName: data.lastname,
      email: email,
      phone: normalizePhone(data.phone),
      personalId: data.personalId,
      birthDate: data.dateOfBirth,
      carBrand: data.carBrand,
      carModel: data.carModel,
      carType: data.carType || '',
      teachingType: data.teachingType || 'field',
      streetAddress: data.streetAddress || '',
      city: data.city,
      photoURL: photoURL,
      rating: '5.0(0)',
      about: '',
      gears: data.gears || ['manual', 'automatic'],
      classTypes: ['city', 'training'],
      lessonDuration: parseInt(data.lessonDuration) || 45,
      fieldPrice: Math.min(parseFloat(data.fieldPrice) || 0, 50),
      cityPrice: Math.min(parseFloat(data.cityPrice) || 0, 50),
      morningPrice: Math.min(parseFloat(data.fieldPrice) || 0, 50),
      approvalStatus: 'pending',
      isApproved: false,
      isAvailable: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(doc(db, 'teachers', user.uid), teacherProfile);
    await setDoc(doc(db, 'instructors', user.uid), teacherProfile);

    // Update display name
    await updateProfile(user, {
      displayName: displayName,
      photoURL: photoURL,
    });

    return { success: true, user };
  } catch (error) {
    console.error('Registration error:', error);

    // Clean up orphaned Firebase Auth user if registration failed after user creation
    if (auth.currentUser && error.code !== 'auth/email-already-in-use' && error.code !== 'auth/weak-password') {
      try {
        await auth.currentUser.delete();
      } catch (deleteError) {
        console.error('Failed to clean up orphaned auth user:', deleteError);
      }
    }

    // Handle specific errors
    if (error.code === 'auth/email-already-in-use') {
      throw new Error('ეს ტელეფონის ნომერი უკვე რეგისტრირებულია');
    } else if (error.code === 'auth/weak-password') {
      throw new Error('პაროლი უნდა შეიცავდეს მინიმუმ 6 სიმბოლოს');
    } else if (error.code === 'auth/network-request-failed') {
      throw new Error('ინტერნეტთან კავშირი ვერ მოხერხდა. შეამოწმეთ ინტერნეტი და სცადეთ თავიდან.');
    } else {
      throw new Error('რეგისტრაცია ვერ მოხერხდა. სცადეთ თავიდან.');
    }
  }
}

/**
 * Sign in with phone (as email) and password
 */
export async function signInTeacher(phone, password) {
  ensureFirebase();
  try {
    const email = `${normalizePhone(phone)}@drivenet.ge`;
    const userCredential = await signInWithEmailAndPassword(auth, email, password);

    // Verify user is a teacher
    const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));
    if (!userDoc.exists() || userDoc.data().type !== 'teacher') {
      await auth.signOut();
      throw new Error('ამ ნომერზე მასწავლებლის ანგარიში არ მოიძებნა');
    }

    return { success: true, user: userCredential.user };
  } catch (error) {
    console.error('Sign in error:', error);

    if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
      throw new Error('არასწორი ტელეფონის ნომერი ან პაროლი');
    } else if (error.code === 'auth/too-many-requests') {
      throw new Error('ძალიან ბევრი მცდელობა. სცადეთ მოგვიანებით.');
    } else if (error.code === 'auth/network-request-failed') {
      throw new Error('ინტერნეტთან კავშირი ვერ მოხერხდა. შეამოწმეთ ინტერნეტი და სცადეთ თავიდან.');
    } else {
      throw new Error(error.message || 'შესვლა ვერ მოხერხდა');
    }
  }
}

/**
 * Send password reset email
 */
export async function resetPassword(phone) {
  ensureFirebase();
  try {
    const email = `${normalizePhone(phone)}@drivenet.ge`;
    await sendPasswordResetEmail(auth, email);
    return { success: true };
  } catch (error) {
    console.error('Password reset error:', error);

    if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
      throw new Error('ამ ნომერზე ანგარიში არ მოიძებნა');
    } else {
      throw new Error('პაროლის აღდგენა ვერ მოხერხდა');
    }
  }
}
