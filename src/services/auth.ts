import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import type { Role } from '../types';
import { isNorthwesternEmail } from '../utilities/format';
import { auth, db } from './firebase';

export type AuthEvent = { kind: 'signedIn'; user: User } | { kind: 'signedOut' } | { kind: 'rejected' };

export const signInWithGoogle = async (): Promise<void> => {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  await signInWithPopup(auth, provider);
};

export const signOutUser = (): Promise<void> => signOut(auth);

/** Non-Northwestern accounts are signed out straight away and reported as rejected. */
export const subscribeToAuth = (onEvent: (event: AuthEvent) => void): (() => void) =>
  onAuthStateChanged(auth, async (user) => {
    if (!user) onEvent({ kind: 'signedOut' });
    else if (user.emailVerified && isNorthwesternEmail(user.email)) onEvent({ kind: 'signedIn', user });
    else {
      await signOutUser();
      onEvent({ kind: 'rejected' });
    }
  });

/** Team members get `admin` by having a doc at roles/{email} (added in the Firebase console). */
export const getRole = async (email: string): Promise<Role> => {
  const snap = await getDoc(doc(db, 'roles', email.toLowerCase()));
  return snap.exists() && snap.data().role === 'admin' ? 'admin' : 'user';
};
