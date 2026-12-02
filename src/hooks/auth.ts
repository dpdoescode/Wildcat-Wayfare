import { createContext, useContext } from 'react';
import type { AppUser } from '../types';

export type AuthState =
  | { status: 'loading' }
  | { status: 'signedOut'; error: string | null }
  | { status: 'signedIn'; user: AppUser };

export interface AuthContextValue {
  state: AuthState;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export const useAuth = (): AuthContextValue => {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
};

/** The signed-in user, for screens that only render when signed in. */
export const useUser = (): AppUser => {
  const { state } = useAuth();
  if (state.status !== 'signedIn') throw new Error('useUser requires a signed-in user');
  return state.user;
};
