import { getAnalytics, isSupported, logEvent, setUserProperties, type Analytics } from 'firebase/analytics';
import type { User } from 'firebase/auth';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import type { FeedbackKind } from '../types';
import { cleanSource } from '../utilities/source';
import { app, db, firebaseConfig, usingEmulators } from './firebase';

// Google Analytics for Firebase. Off for local emulators and until a measurementId is pasted into firebase.ts.
// Events show up in the Firebase console under Analytics (DebugView live, reports within ~24h).

const analyticsEnabled = !usingEmulators && !firebaseConfig.measurementId.startsWith('REPLACE');

const analytics: Promise<Analytics | null> = analyticsEnabled
  ? isSupported().then((ok) => (ok ? getAnalytics(app) : null)).catch(() => null)
  : Promise.resolve(null);

/** Events the team watches. The funnel is sign_in_page_view → sign_up → login on later days. */
export type AppEvent =
  | { name: 'sign_in_page_view'; params: { source: string } }
  | { name: 'login'; params: { method: 'google' } }
  | { name: 'sign_up'; params: { method: 'google'; source: string } }
  | { name: 'post_trip'; params: { seats: number; round_trip: boolean } }
  | { name: 'join_ride' }
  | { name: 'leave_ride' }
  | { name: 'cancel_trip' }
  | { name: 'save_profile' }
  | { name: 'share_trip' }
  | { name: 'post_plan'; params: { kind: string } }
  | { name: 'join_plan' }
  | { name: 'leave_plan' }
  | { name: 'cancel_plan' }
  | { name: 'edit_plan' }
  | { name: 'plan_to_rides'; params: { found: boolean } }
  | { name: 'say_hi' }
  | { name: 'send_feedback'; params: { kind: FeedbackKind } };

export const track = (event: AppEvent): void => {
  void analytics.then((a) => {
    if (a) logEvent(a, event.name as string, 'params' in event ? event.params : undefined);
  });
};

const SOURCE_KEY = 'wayfare-source';

/** Where this browser first came from: ?ref=groupme, ?ref=email, ?ref=poster… Remembered across visits. */
const visitSource = (): string => {
  const ref = new URLSearchParams(location.search).get('ref');
  if (ref && !localStorage.getItem(SOURCE_KEY)) localStorage.setItem(SOURCE_KEY, cleanSource(ref));
  return localStorage.getItem(SOURCE_KEY) ?? 'direct';
};

/** Logs one view of the sign-in page, and tags the visitor with where they came from. */
export const trackSignInPage = (): void => {
  const source = visitSource();
  void analytics.then((a) => a && setUserProperties(a, { first_source: source }));
  track({ name: 'sign_in_page_view', params: { source } });
};

/** A brand-new account is a sign_up; anyone else is a returning login. */
export const trackSignIn = (user: User): void => {
  const { creationTime, lastSignInTime } = user.metadata;
  track(
    creationTime && creationTime === lastSignInTime
      ? { name: 'sign_up', params: { method: 'google', source: visitSource() } }
      : { name: 'login', params: { method: 'google' } },
  );
};

/** Saved to Firestore's `feedback` collection; read it in the Firebase console. */
export const sendFeedback = async (kind: FeedbackKind, message: string, page: string, email: string) => {
  await addDoc(collection(db, 'feedback'), { kind, message, page, email, createdAt: serverTimestamp() });
  track({ name: 'send_feedback', params: { kind } });
};
