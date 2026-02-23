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
  addDoc,
  limit,
} from 'firebase/firestore';
import { db } from '../firebase';

const COLLECTION = 'notifications';

// Notification types
export const NotificationType = {
  BOOKING_NEW: 'booking_new',
  BOOKING_CONFIRMED: 'booking_confirmed',
  BOOKING_CANCELLED: 'booking_cancelled',
  BOOKING_REMINDER: 'booking_reminder',
  LESSON_COMPLETED: 'lesson_completed',
  PAYMENT_RECEIVED: 'payment_received',
  REVIEW_RECEIVED: 'review_received',
  SYSTEM: 'system',
};

// Get notification by ID
export async function getNotificationById(notificationId) {
  const docRef = doc(db, COLLECTION, notificationId);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() };
  }
  return null;
}

// Get notifications for a user
export async function getUserNotifications(userId, limitCount = 50) {
  const q = query(
    collection(db, COLLECTION),
    where('userId', '==', userId),
    limit(limitCount)
  );
  const snapshot = await getDocs(q);

  return snapshot.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }))
    .sort((a, b) => {
      const ta = a.createdAt?.toMillis?.() ?? a.createdAt?.seconds ?? 0;
      const tb = b.createdAt?.toMillis?.() ?? b.createdAt?.seconds ?? 0;
      return tb - ta;
    });
}

// Get unread notifications for a user
export async function getUnreadNotifications(userId) {
  const q = query(
    collection(db, COLLECTION),
    where('userId', '==', userId),
    where('read', '==', false)
  );
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}

// Get unread count
export async function getUnreadCount(userId) {
  const notifications = await getUnreadNotifications(userId);
  return notifications.length;
}

// Create a notification
export async function createNotification({
  userId,
  type,
  title,
  message,
  data = {},
}) {
  const notificationData = {
    userId,
    type,
    title,
    message,
    data,
    read: false,
    createdAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, COLLECTION), notificationData);
  return { id: docRef.id, ...notificationData };
}

// Mark notification as read
export async function markAsRead(notificationId) {
  const docRef = doc(db, COLLECTION, notificationId);
  await updateDoc(docRef, {
    read: true,
    readAt: serverTimestamp(),
  });
}

// Mark all notifications as read for a user
export async function markAllAsRead(userId) {
  const notifications = await getUnreadNotifications(userId);

  for (const notification of notifications) {
    await markAsRead(notification.id);
  }
}

// Delete a notification
export async function deleteNotification(notificationId) {
  const docRef = doc(db, COLLECTION, notificationId);
  await deleteDoc(docRef);
}

// Helper: Create booking notification for teacher
export async function notifyTeacherNewBooking(teacherId, studentName, date, times) {
  return createNotification({
    userId: teacherId,
    type: NotificationType.BOOKING_NEW,
    title: 'ახალი დაჯავშნა',
    message: `${studentName} - ${date}, ${times.join(', ')}`,
    data: { studentName, date, times },
  });
}

// Helper: Create booking confirmation notification for student
export async function notifyStudentBookingConfirmed(studentId, teacherName, date, times) {
  return createNotification({
    userId: studentId,
    type: NotificationType.BOOKING_CONFIRMED,
    title: 'დაჯავშნა დადასტურებულია',
    message: `${teacherName} - ${date}, ${times.join(', ')}`,
    data: { teacherName, date, times },
  });
}

// Helper: Create cancellation notification
export async function notifyBookingCancelled(userId, otherPartyName, date, times) {
  return createNotification({
    userId,
    type: NotificationType.BOOKING_CANCELLED,
    title: 'დაჯავშნა გაუქმებულია',
    message: `${otherPartyName} - ${date}, ${times.join(', ')}`,
    data: { otherPartyName, date, times },
  });
}

// Helper: Create payment notification for teacher
export async function notifyTeacherPaymentReceived(teacherId, studentName, amount) {
  return createNotification({
    userId: teacherId,
    type: NotificationType.PAYMENT_RECEIVED,
    title: 'თანხა მიღებულია',
    message: `${studentName} - ${amount}₾`,
    data: { studentName, amount },
  });
}
