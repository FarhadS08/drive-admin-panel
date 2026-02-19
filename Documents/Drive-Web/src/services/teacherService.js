import {
  doc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
  updateDoc,
  serverTimestamp,
  orderBy,
  limit
} from 'firebase/firestore';
import { db } from '@/lib/firebase';

function ensureDb() {
  if (!db) {
    throw new Error('Firebase is not initialized. Check your environment variables.');
  }
}

/**
 * Get teacher data by user ID
 */
export async function getTeacherData(userId) {
  ensureDb();
  try {
    const userDocRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userDocRef);

    if (userDoc.exists() && userDoc.data().type === 'teacher') {
      return { success: true, data: userDoc.data() };
    } else {
      throw new Error('მასწავლებელი ვერ მოიძებნა');
    }
  } catch (error) {
    console.error('Error fetching teacher data:', error);
    throw error;
  }
}

/**
 * Update teacher profile
 */
export async function updateTeacherProfile(userId, updates) {
  ensureDb();
  try {
    const userDocRef = doc(db, 'users', userId);
    await updateDoc(userDocRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
    return { success: true };
  } catch (error) {
    console.error('Error updating teacher profile:', error);
    throw new Error('პროფილის განახლება ვერ მოხერხდა');
  }
}

/**
 * Toggle teacher working status
 */
export async function toggleWorkingStatus(userId, isWorking) {
  ensureDb();
  try {
    const userDocRef = doc(db, 'users', userId);
    await updateDoc(userDocRef, {
      isWorking,
      updatedAt: serverTimestamp(),
    });
    return { success: true };
  } catch (error) {
    console.error('Error toggling working status:', error);
    throw new Error('სტატუსის შეცვლა ვერ მოხერხდა');
  }
}

/**
 * Get teacher's bookings
 */
export async function getTeacherBookings(teacherId, status = null) {
  ensureDb();
  try {
    const bookingsRef = collection(db, 'bookings');
    let q = query(
      bookingsRef,
      where('teacherId', '==', teacherId),
      orderBy('date', 'desc')
    );

    if (status) {
      q = query(q, where('status', '==', status));
    }

    const querySnapshot = await getDocs(q);
    const bookings = [];

    querySnapshot.forEach((doc) => {
      bookings.push({
        id: doc.id,
        ...doc.data(),
      });
    });

    return { success: true, bookings };
  } catch (error) {
    console.error('Error fetching bookings:', error);
    throw new Error('ჯავშნების ჩატვირთვა ვერ მოხერხდა');
  }
}

/**
 * Get teacher's upcoming bookings
 */
export async function getUpcomingBookings(teacherId) {
  ensureDb();
  try {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    const bookingsRef = collection(db, 'bookings');
    const q = query(
      bookingsRef,
      where('teacherId', '==', teacherId),
      where('date', '>=', today),
      where('status', '==', 'confirmed'),
      orderBy('date', 'asc')
    );

    const querySnapshot = await getDocs(q);
    const bookings = [];

    querySnapshot.forEach((doc) => {
      bookings.push({
        id: doc.id,
        ...doc.data(),
      });
    });

    return { success: true, bookings };
  } catch (error) {
    console.error('Error fetching upcoming bookings:', error);
    throw error;
  }
}

/**
 * Get teacher's booking history
 */
export async function getBookingHistory(teacherId, daysBack = 30) {
  ensureDb();
  try {
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - daysBack);
    const pastDateStr = `${pastDate.getFullYear()}-${String(pastDate.getMonth() + 1).padStart(2, '0')}-${String(pastDate.getDate()).padStart(2, '0')}`;

    const bookingsRef = collection(db, 'bookings');
    const q = query(
      bookingsRef,
      where('teacherId', '==', teacherId),
      where('date', '>=', pastDateStr),
      orderBy('date', 'desc')
    );

    const querySnapshot = await getDocs(q);
    const bookings = [];

    querySnapshot.forEach((doc) => {
      bookings.push({
        id: doc.id,
        ...doc.data(),
      });
    });

    return { success: true, bookings };
  } catch (error) {
    console.error('Error fetching booking history:', error);
    throw error;
  }
}

/**
 * Calculate teacher earnings
 */
export async function calculateEarnings(teacherId, startDate, endDate) {
  ensureDb();
  try {
    const bookingsRef = collection(db, 'bookings');
    const q = query(
      bookingsRef,
      where('teacherId', '==', teacherId),
      where('status', '==', 'confirmed'),
      where('date', '>=', startDate),
      where('date', '<=', endDate)
    );

    const querySnapshot = await getDocs(q);
    let totalEarnings = 0;
    let totalLessons = 0;
    const earningsByDate = {};

    querySnapshot.forEach((doc) => {
      const booking = doc.data();
      totalEarnings += booking.totalPrice || booking.price || 0;
      totalLessons += 1;

      // Group by date
      if (!earningsByDate[booking.date]) {
        earningsByDate[booking.date] = {
          earnings: 0,
          count: 0,
        };
      }
      earningsByDate[booking.date].earnings += booking.totalPrice || booking.price || 0;
      earningsByDate[booking.date].count += 1;
    });

    return {
      success: true,
      totalEarnings,
      totalLessons,
      earningsByDate,
    };
  } catch (error) {
    console.error('Error calculating earnings:', error);
    throw error;
  }
}

/**
 * Get all teachers (for student view)
 */
export async function getAllTeachers(filters = {}) {
  ensureDb();
  try {
    const usersRef = collection(db, 'users');
    let q = query(usersRef, where('type', '==', 'teacher'));

    // Apply filters
    if (filters.city) {
      q = query(q, where('city', '==', filters.city));
    }
    if (filters.carType) {
      q = query(q, where('carType', '==', filters.carType));
    }
    if (filters.isWorking !== undefined) {
      q = query(q, where('isWorking', '==', filters.isWorking));
    }

    const querySnapshot = await getDocs(q);
    const teachers = [];

    querySnapshot.forEach((doc) => {
      if (doc.data().status === 'approved' || doc.data().status === 'active') {
        teachers.push({
          id: doc.id,
          ...doc.data(),
        });
      }
    });

    return { success: true, teachers };
  } catch (error) {
    console.error('Error fetching teachers:', error);
    throw error;
  }
}
