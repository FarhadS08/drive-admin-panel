import { doc, getDoc } from 'firebase/firestore';
import { db } from './firebase';
import { adminMessaging } from './firebaseAdmin';

/**
 * Send an FCM push notification to a user.
 * Looks up the user's fcmToken from Firestore, then sends via Admin SDK.
 * Silently no-ops if the user has no token or messaging isn't configured.
 *
 * @param {string} userId - Firestore user document ID
 * @param {{ title: string, body: string, data?: Record<string, string> }} notification
 */
export async function sendPushNotification(userId, { title, body, data = {} }) {
  try {
    const userSnap = await getDoc(doc(db, 'users', userId));
    if (!userSnap.exists()) return;

    const fcmToken = userSnap.data().fcmToken;
    if (!fcmToken) return;

    // Ensure all data values are strings (FCM requirement)
    const stringData = Object.fromEntries(
      Object.entries(data).map(([k, v]) => [k, String(v)])
    );

    await adminMessaging.send({
      token: fcmToken,
      notification: { title, body },
      data: stringData,
      webpush: {
        notification: {
          title,
          body,
          icon: '/logo.png',
          badge: '/logo.png',
          requireInteraction: true,
        },
        fcmOptions: {
          link: stringData.url || '/',
        },
      },
    });
  } catch (err) {
    // Token expired / invalid — not a fatal error, just log
    console.error(`FCM push failed for user ${userId}:`, err.message);
  }
}

/**
 * Send push notifications to multiple users in parallel.
 */
export async function sendPushNotifications(userIds, notification) {
  await Promise.all(userIds.map((uid) => sendPushNotification(uid, notification)));
}
