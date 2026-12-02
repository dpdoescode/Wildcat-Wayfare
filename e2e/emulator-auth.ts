import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { auth } from '../src/services/firebase';

/** Signs in as a fake Google account. Only works against the local Auth emulator. */
export async function signInToEmulator(email: string, name: string) {
  if (!auth.emulatorConfig || auth.app.options.projectId !== 'demo-wayfare') {
    throw new Error('Test sign-in requires the Wildcat Wayfare Auth emulator.');
  }
  const credential = GoogleAuthProvider.credential(JSON.stringify({ sub: email, email, name, email_verified: true }));
  await signInWithCredential(auth, credential);
}
