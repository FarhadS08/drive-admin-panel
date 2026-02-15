import {
  collection,
  query,
  where,
  onSnapshot,
  doc,
  limit,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { showLocalNotification } from './notificationService';

/**
 * Listen to real-time booking updates for a teacher
 * Returns an unsubscribe function
 */
export function subscribeToBookings(teacherId, callbacks = {}) {
  try {
    const bookingsRef = collection(db, 'bookings');
    const q = query(
      bookingsRef,
      where('teacherId', '==', teacherId),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const changes = snapshot.docChanges();

        changes.forEach((change) => {
          const booking = {
            id: change.doc.id,
            ...change.doc.data(),
          };

          if (change.type === 'added') {
            // New booking
            if (callbacks.onNew) {
              callbacks.onNew(booking);
            }

            // Show notification for new bookings
            showLocalNotification('🎉 ახალი ჯავშანი!', {
              body: `${booking.studentName || 'სტუდენტი'} გითხოვთ გაკვეთილს`,
              tag: `booking-${booking.id}`,
            });
          } else if (change.type === 'modified') {
            // Booking updated
            if (callbacks.onUpdate) {
              callbacks.onUpdate(booking);
            }

            // Show notification for status changes
            if (booking.status === 'confirmed') {
              showLocalNotification('✅ დადასტურებული ჯავშანი', {
                body: `ჯავშანი ${booking.id} დადასტურდა`,
                tag: `booking-${booking.id}`,
              });
            } else if (booking.status === 'cancelled') {
              showLocalNotification('❌ გაუქმებული ჯავშანი', {
                body: `ჯავშანი ${booking.id} გაუქმდა`,
                tag: `booking-${booking.id}`,
              });
            }
          } else if (change.type === 'removed') {
            // Booking deleted
            if (callbacks.onDelete) {
              callbacks.onDelete(booking.id);
            }
          }
        });

        // Provide all current bookings
        const allBookings = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        if (callbacks.onChange) {
          callbacks.onChange(allBookings);
        }
      },
      (error) => {
        console.error('Error listening to bookings:', error);
        if (callbacks.onError) {
          callbacks.onError(error);
        }
      }
    );

    return unsubscribe;
  } catch (error) {
    console.error('Error setting up booking subscription:', error);
    throw error;
  }
}

/**
 * Listen to real-time updates for upcoming bookings only
 */
export function subscribeToUpcomingBookings(teacherId, callbacks = {}) {
  try {
    const today = new Date().toISOString().split('T')[0];
    const bookingsRef = collection(db, 'bookings');
    const q = query(
      bookingsRef,
      where('teacherId', '==', teacherId),
      where('date', '>=', today),
      where('status', '==', 'confirmed'),
      limit(20)
    );

    return onSnapshot(q, (snapshot) => {
      const bookings = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      if (callbacks.onChange) {
        callbacks.onChange(bookings);
      }
    });
  } catch (error) {
    console.error('Error setting up upcoming bookings subscription:', error);
    throw error;
  }
}

/**
 * Listen to teacher profile updates
 */
export function subscribeToTeacherProfile(teacherId, callback) {
  try {
    const teacherDocRef = doc(db, 'users', teacherId);

    return onSnapshot(teacherDocRef, (docSnapshot) => {
      if (docSnapshot.exists()) {
        const raw = docSnapshot.data();
        // Normalize field names (Firestore may have capitalized field names)
        const teacherData = {
          id: docSnapshot.id,
          ...raw,
          name: raw.name || raw.Name || raw.displayName || `${raw.firstName || raw.firstname || ''} ${raw.lastName || raw.lastname || ''}`.trim() || null,
          city: raw.city || raw.City || null,
          photoURL: raw.photoURL || raw.PhotoURL || null,
          phone: raw.phone || raw.Phone || raw.phoneNumber || null,
          carType: raw.carType || raw.CarType || raw.car || null,
          rating: raw.rating || '5.0(0)',
          isWorking: raw.isWorking || false,
        };
        callback(teacherData);
      }
    });
  } catch (error) {
    console.error('Error setting up teacher profile subscription:', error);
    throw error;
  }
}

/**
 * Listen to earnings updates in real-time
 * Calculates earnings on the fly as bookings change
 */
export function subscribeToEarnings(teacherId, dateRange, callback) {
  try {
    const { startDate, endDate } = dateRange;
    const bookingsRef = collection(db, 'bookings');
    const q = query(
      bookingsRef,
      where('teacherId', '==', teacherId),
      where('status', 'in', ['confirmed', 'completed']),
      where('date', '>=', startDate),
      where('date', '<=', endDate)
    );

    return onSnapshot(q, (snapshot) => {
      let totalEarnings = 0;
      let totalLessons = 0;
      const earningsByDate = {};

      snapshot.forEach((doc) => {
        const booking = doc.data();
        const amount = booking.totalPrice || booking.price || 0;

        totalEarnings += amount;
        totalLessons += 1;

        // Group by date
        if (!earningsByDate[booking.date]) {
          earningsByDate[booking.date] = {
            earnings: 0,
            count: 0,
          };
        }
        earningsByDate[booking.date].earnings += amount;
        earningsByDate[booking.date].count += 1;
      });

      callback({
        totalEarnings,
        totalLessons,
        earningsByDate,
      });
    });
  } catch (error) {
    console.error('Error setting up earnings subscription:', error);
    throw error;
  }
}

/**
 * Subscribe to multiple real-time data sources
 * Returns a function to unsubscribe from all
 */
export function subscribeToTeacherDashboard(teacherId, callbacks = {}) {
  const unsubscribers = [];

  // Subscribe to bookings
  if (callbacks.onBookingsChange) {
    const unsubBookings = subscribeToBookings(teacherId, {
      onChange: callbacks.onBookingsChange,
    });
    unsubscribers.push(unsubBookings);
  }

  // Subscribe to profile
  if (callbacks.onProfileChange) {
    const unsubProfile = subscribeToTeacherProfile(teacherId, callbacks.onProfileChange);
    unsubscribers.push(unsubProfile);
  }

  // Return combined unsubscribe function
  return () => {
    unsubscribers.forEach((unsub) => unsub());
  };
}
