import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID,
  measurementId: process.env.FIREBASE_MEASUREMENT_ID,
  // This is a property that the Firebase JS SDK understands.
  // It's not a standard part of the config object from the Firebase console.
  ...(process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY && {
    appVerificationDisabledForTesting: true,
  }),
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

// This is a hack to set the reCAPTCHA container.
// In a real app, you would likely have a more robust solution.
if (typeof window !== 'undefined') {
  (auth.settings as any).recaptchaParameters = {
    sitekey: process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY,
  };
}

export { app, auth, db };
