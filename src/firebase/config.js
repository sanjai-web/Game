// Firebase Configuration for MindBloom Platform
import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics, isSupported } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyAWAiLwzIZitMCG3o27u7S62Wldmhg1ATc",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "game-ff98e.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "game-ff98e",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "game-ff98e.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "795149758681",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:795149758681:web:57cb96fb57db47c672cec8",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-H86B79JN25"
};

// Initialize App
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const auth = getAuth(app);
const db = getFirestore(app);

// Analytics (Only available in browser environment)
let analytics = null;
if (typeof window !== 'undefined') {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  }).catch(() => {});
}

export const isConfiguredFirebase = true;
export { app, auth, db, analytics };
