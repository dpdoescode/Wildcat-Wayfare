import { initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';

// From Firebase console → Project settings → Your apps. Not secret: access is enforced by firestore.rules.
export const firebaseConfig = {
  apiKey: 'AIzaSyAt32Wuh4JZ16XjWHJM6bkK0yBXp3BRxOE',
  authDomain: 'wildcat-wayfare-aae62.firebaseapp.com',
  projectId: 'wildcat-wayfare-aae62',
  storageBucket: 'wildcat-wayfare-aae62.firebasestorage.app',
  messagingSenderId: '491848733529',
  appId: '1:491848733529:web:b371bfcbaea7c954e87248',
  measurementId: 'G-1V76JWF649',
};

/** `npm run dev:local` and the Playwright tests run against local emulators with fake data. */
export const usingEmulators = import.meta.env.DEV && import.meta.env.MODE === 'e2e';
export const isConfigured = usingEmulators || !firebaseConfig.projectId.startsWith('REPLACE');

const host = '127.0.0.1';

export const app = initializeApp(
  usingEmulators
    ? { apiKey: 'demo-wayfare-key', authDomain: `${host}:29099`, projectId: 'demo-wayfare' }
    : firebaseConfig,
);
export const auth = getAuth(app);
export const db = getFirestore(app);

if (usingEmulators) {
  connectAuthEmulator(auth, `http://${host}:29099`, { disableWarnings: true });
  connectFirestoreEmulator(db, host, 28080);
}
