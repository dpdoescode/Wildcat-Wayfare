import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type DocumentData,
} from 'firebase/firestore';
import { emptyBudget, type BreakEvent, type Budget, type Trip } from '../types';
import { track } from './analytics';
import { db } from './firebase';

type Listener<T> = (value: T) => void;
type OnError = (error: Error) => void;

const withId = <T,>(id: string, data: DocumentData) => ({ id, ...data }) as T;

// ---- Trips ----

export const subscribeToTrips = (today: string, onData: Listener<Trip[]>, onError: OnError) =>
  onSnapshot(
    query(collection(db, 'trips'), where('date', '>=', today), orderBy('date')),
    (snap) => onData(snap.docs.map((d) => withId<Trip>(d.id, d.data()))),
    onError,
  );

export type NewTrip = Omit<Trip, 'id' | 'riders'>;

export const postTrip = async (trip: NewTrip): Promise<string> => {
  const ref = await addDoc(collection(db, 'trips'), { ...trip, riders: [], createdAt: serverTimestamp() });
  track({ name: 'post_trip', params: { seats: trip.seats } });
  return ref.id;
};

export const joinTrip = async (tripId: string, email: string) => {
  await updateDoc(doc(db, 'trips', tripId), { riders: arrayUnion(email) });
  track({ name: 'join_ride' });
};

export const leaveTrip = async (tripId: string, email: string) => {
  await updateDoc(doc(db, 'trips', tripId), { riders: arrayRemove(email) });
  track({ name: 'leave_ride' });
};
export const cancelTrip = (tripId: string) => deleteDoc(doc(db, 'trips', tripId));

// ---- Staying on campus ----

export const subscribeToEvents = (today: string, onData: Listener<BreakEvent[]>, onError: OnError) =>
  onSnapshot(
    query(collection(db, 'events'), where('date', '>=', today), orderBy('date')),
    (snap) => onData(snap.docs.map((d) => withId<BreakEvent>(d.id, d.data()))),
    onError,
  );

export const postEvent = async (event: Omit<BreakEvent, 'id'>) => {
  await addDoc(collection(db, 'events'), { ...event, createdAt: serverTimestamp() });
  track({ name: 'add_event' });
};

export const deleteEvent = (id: string) => deleteDoc(doc(db, 'events', id));

// ---- Budget (one per student, private) ----

export const subscribeToBudget = (uid: string, onData: Listener<Budget>, onError: OnError) =>
  onSnapshot(
    doc(db, 'budgets', uid),
    (snap) => onData({ ...emptyBudget, ...(snap.data() as Partial<Budget> | undefined) }),
    onError,
  );

export const saveBudget = (uid: string, budget: Budget) => setDoc(doc(db, 'budgets', uid), budget);
