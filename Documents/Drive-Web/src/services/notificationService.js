import { messaging } from '@/lib/firebase';
import { getToken, onMessage } from 'firebase/messaging';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

/**
 * Request notification permission and get FCM token
 */
export async function requestNotificationPermission(userId) {
  try {
    if (!messaging) {
      console.log('FCM is not supported in this browser');
      return { success: false, error: 'FCM not supported' };
    }

    const permission = await Notification.requestPermission();

    if (permission === 'granted') {
      console.log('Notification permission granted');

      // Get FCM token
      const token = await getToken(messaging, {
        vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
      });

      if (token) {
        console.log('FCM Token:', token);

        // Save token to user document
        if (userId) {
          const userDocRef = doc(db, 'users', userId);
          await updateDoc(userDocRef, {
            fcmToken: token,
            fcmTokenUpdatedAt: new Date().toISOString(),
          });
        }

        return { success: true, token };
      } else {
        console.log('No registration token available');
        return { success: false, error: 'No token available' };
      }
    } else {
      console.log('Notification permission denied');
      return { success: false, error: 'Permission denied' };
    }
  } catch (error) {
    console.error('Error requesting notification permission:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Listen for foreground messages
 */
export function onForegroundMessage(callback) {
  if (!messaging) {
    console.log('FCM is not supported in this browser');
    return () => {};
  }

  return onMessage(messaging, (payload) => {
    console.log('Foreground message received:', payload);

    // Show browser notification
    if (Notification.permission === 'granted') {
      const notificationTitle = payload.notification?.title || 'New Notification';
      const notificationOptions = {
        body: payload.notification?.body || '',
        icon: payload.notification?.icon || '/logo.png',
        badge: '/logo.png',
        data: payload.data,
      };

      new Notification(notificationTitle, notificationOptions);
    }

    // Call callback with payload
    if (callback) {
      callback(payload);
    }
  });
}

/**
 * Show local notification
 */
export function showLocalNotification(title, options = {}) {
  if (Notification.permission === 'granted') {
    new Notification(title, {
      body: options.body || '',
      icon: options.icon || '/logo.png',
      badge: '/logo.png',
      ...options,
    });
  }
}

/**
 * Check if notifications are supported
 */
export function isNotificationSupported() {
  return 'Notification' in window && messaging !== null;
}

/**
 * Get current notification permission status
 */
export function getNotificationPermissionStatus() {
  if ('Notification' in window) {
    return Notification.permission;
  }
  return 'unsupported';
}
