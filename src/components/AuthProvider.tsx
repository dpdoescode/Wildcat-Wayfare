import { useEffect, useState, type PropsWithChildren } from 'react';
import { FirebaseError } from 'firebase/app';
import { AuthContext, type AuthState } from '../hooks/auth';
import { trackSignIn } from '../services/analytics';
import { getRole, signInWithGoogle, signOutUser, subscribeToAuth } from '../services/auth';

const IGNORED_ERRORS = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request'];

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const [state, setState] = useState<AuthState>({ status: 'loading' });

  useEffect(
    () =>
      subscribeToAuth(async (event) => {
        if (event.kind === 'signedOut') {
          setState((prev) => ({ status: 'signedOut', error: prev.status === 'signedOut' ? prev.error : null }));
          return;
        }
        if (event.kind === 'rejected') {
          setState({ status: 'signedOut', error: 'Sign in with your Northwestern Google account.' });
          return;
        }
        const { user } = event;
        const email = (user.email ?? '').toLowerCase();
        trackSignIn(user);
        let role: 'user' | 'admin' = 'user';
        try {
          role = await getRole(email);
        } catch (error) {
          console.warn('Role not loaded', error);
        }
        setState({ status: 'signedIn', user: { uid: user.uid, email, displayName: user.displayName ?? email, role } });
      }),
    [],
  );

  const signIn = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      if (error instanceof FirebaseError && IGNORED_ERRORS.includes(error.code)) return;
      console.error('Sign-in failed', error);
      setState({ status: 'signedOut', error: 'Couldn’t sign in. Try again.' });
    }
  };

  return <AuthContext value={{ state, signIn, signOut: signOutUser }}>{children}</AuthContext>;
};
