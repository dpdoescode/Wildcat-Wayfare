import {
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
} from 'firebase/firestore';
import type { Plan, Profile, Trip } from '../types';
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

export type NewTrip = Omit<Trip, 'id' | 'riders' | 'cancelled'>;

/** Posts a trip, and its return drive too when one is given. Both are saved together or not at all. */
export const postTrip = async (trip: NewTrip, back?: { date: string; time: string }): Promise<void> => {
  const batch = writeBatch(db);
  const save = (t: NewTrip) =>
    batch.set(doc(collection(db, 'trips')), { ...t, riders: [], cancelled: false, createdAt: serverTimestamp() });
  save(trip);
  if (back) save({ ...trip, from: trip.to, to: trip.from, date: back.date, time: back.time });
  await batch.commit();
  track({ name: 'post_trip', params: { seats: trip.seats, round_trip: !!back } });
};

export const joinTrip = async (tripId: string, email: string) => {
  await updateDoc(doc(db, 'trips', tripId), { riders: arrayUnion(email) });
  track({ name: 'join_ride' });
};

export const leaveTrip = async (tripId: string, email: string) => {
  await updateDoc(doc(db, 'trips', tripId), { riders: arrayRemove(email) });
  track({ name: 'leave_ride' });
};

/** Marks the trip cancelled rather than deleting it, so its riders find out. */
export const cancelTrip = async (tripId: string) => {
  await updateDoc(doc(db, 'trips', tripId), { cancelled: true });
  track({ name: 'cancel_trip' });
};

// ---- Plans ----

export const subscribeToPlans = (today: string, onData: Listener<Plan[]>, onError: OnError) =>
  onSnapshot(
    query(collection(db, 'plans'), where('date', '>=', today), orderBy('date')),
    (snap) => onData(snap.docs.map((d) => withId<Plan>(d.id, d.data()))),
    onError,
  );

export type NewPlan = Omit<Plan, 'id' | 'going' | 'cancelled'>;

export const postPlan = async (plan: NewPlan) => {
  await setDoc(doc(collection(db, 'plans')), { ...plan, going: [], cancelled: false, createdAt: serverTimestamp() });
  track({ name: 'post_plan', params: { kind: plan.kind } });
};

/** What a host can change after posting. Who's going, the host and cancelling are handled elsewhere. */
export type PlanEdit = Pick<Plan, 'title' | 'kind' | 'place' | 'date' | 'time' | 'spots' | 'cost' | 'note'>;

export const updatePlan = async (planId: string, edit: PlanEdit) => {
  await updateDoc(doc(db, 'plans', planId), { ...edit, editedAt: serverTimestamp() });
  track({ name: 'edit_plan' });
};

export const joinPlan = async (planId: string, email: string) => {
  await updateDoc(doc(db, 'plans', planId), { going: arrayUnion(email) });
  track({ name: 'join_plan' });
};

export const leavePlan = async (planId: string, email: string) => {
  await updateDoc(doc(db, 'plans', planId), { going: arrayRemove(email) });
  track({ name: 'leave_plan' });
};

export const cancelPlan = async (planId: string) => {
  await updateDoc(doc(db, 'plans', planId), { cancelled: true });
  track({ name: 'cancel_plan' });
};

// ---- Profiles ----

export const subscribeToProfiles = (onData: Listener<Map<string, Profile>>, onError: OnError) =>
  onSnapshot(
    collection(db, 'profiles'),
    (snap) => onData(new Map(snap.docs.map((d) => [d.id, { ...(d.data() as Omit<Profile, 'email'>), email: d.id }]))),
    onError,
  );

export const saveProfile = async ({ email, ...profile }: Profile) => {
  await setDoc(doc(db, 'profiles', email), { ...profile, updatedAt: serverTimestamp() });
  track({ name: 'save_profile' });
};
