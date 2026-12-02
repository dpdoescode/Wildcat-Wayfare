import { useEffect, useState } from 'react';
import { subscribeToBudget, subscribeToEvents, subscribeToTrips } from '../services/data';
import type { BreakEvent, Budget, Trip } from '../types';
import { localDay } from '../utilities/format';

export type Loadable<T> = { status: 'loading' } | { status: 'ready'; data: T } | { status: 'error'; error: Error };

type Subscribe<T> = (onData: (value: T) => void, onError: (error: Error) => void) => () => void;

/** Live data from a Firestore listener. `key` names what is being listened to; a new key re-subscribes. */
const useLive = <T,>(key: string, subscribe: Subscribe<T>): Loadable<T> => {
  const [state, setState] = useState<{ key: string; value: Loadable<T> }>({ key, value: { status: 'loading' } });
  useEffect(
    () =>
      subscribe(
        (data) => setState({ key, value: { status: 'ready', data } }),
        (error) => {
          console.error(error);
          setState({ key, value: { status: 'error', error } });
        },
      ),
    // `subscribe` is recreated every render; `key` says when it actually changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );
  return state.key === key ? state.value : { status: 'loading' };
};

export const useTrips = (): Loadable<Trip[]> => {
  const today = localDay();
  return useLive(`trips:${today}`, (onData, onError) => subscribeToTrips(today, onData, onError));
};

export const useEvents = (): Loadable<BreakEvent[]> => {
  const today = localDay();
  return useLive(`events:${today}`, (onData, onError) => subscribeToEvents(today, onData, onError));
};

export const useBudget = (uid: string): Loadable<Budget> =>
  useLive(`budget:${uid}`, (onData, onError) => subscribeToBudget(uid, onData, onError));
