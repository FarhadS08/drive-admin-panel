import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

console.log("[Firebase] Initializing with config:", {
  projectId: firebaseConfig.projectId,
  authDomain: firebaseConfig.authDomain,
  apiKeyPresent: !!firebaseConfig.apiKey,
  apiKeyLength: firebaseConfig.apiKey?.length,
});

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Sign in anonymously to access Firestore
// This allows the admin panel to read/write data according to Firestore security rules
let authInitialized = false;

export async function initializeFirebaseAuth(): Promise<void> {
  if (authInitialized) {
    console.log("[Firebase] Auth already initialized");
    return;
  }

  console.log("[Firebase] initializeFirebaseAuth called");
  
  return new Promise((resolve, reject) => {
    console.log("[Firebase] Setting up auth state listener...");
    
    const unsubscribe = onAuthStateChanged(
      auth,
      async (user) => {
        console.log("[Firebase] Auth state changed. User:", user ? user.uid : "null");
        
        if (user) {
          console.log("[Firebase] Already signed in:", {
            uid: user.uid,
            isAnonymous: user.isAnonymous,
            providerId: user.providerId,
          });
          authInitialized = true;
          unsubscribe();
          resolve();
        } else {
          try {
            console.log("[Firebase] No user found, signing in anonymously...");
            const userCredential = await signInAnonymously(auth);
            console.log("[Firebase] Anonymous sign-in successful!", {
              uid: userCredential.user.uid,
              isAnonymous: userCredential.user.isAnonymous,
            });
            authInitialized = true;
            unsubscribe();
            resolve();
          } catch (error: any) {
            console.error("[Firebase] Anonymous sign-in failed:", error);
            console.error("[Firebase] Error code:", error.code);
            console.error("[Firebase] Error message:", error.message);
            unsubscribe();
            reject(error);
          }
        }
      },
      (error) => {
        console.error("[Firebase] Auth state change error:", error);
        unsubscribe();
        reject(error);
      }
    );
  });
}

// Auto-initialize auth when module loads
initializeFirebaseAuth().catch((error) => {
  console.error("[Firebase] Failed to initialize auth:", error);
});

export default app;
