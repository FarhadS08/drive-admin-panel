import { adminAuth } from './firebaseAdmin';

/**
 * Verify the Firebase ID token from the Authorization header.
 * Returns the decoded token (contains uid, email, etc.) or null if invalid.
 */
export async function verifyAuthToken(request) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const idToken = authHeader.split('Bearer ')[1];
  if (!idToken) {
    return null;
  }

  try {
    const decodedToken = await adminAuth.verifyIdToken(idToken);
    return decodedToken;
  } catch (error) {
    console.error('Token verification failed:', error.message);
    return null;
  }
}
