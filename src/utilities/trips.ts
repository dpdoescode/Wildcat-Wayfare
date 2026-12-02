import type { Trip } from '../types';

/** What each person pays if the car fills up: the cost split across riders plus the driver, rounded up. */
export const sharePerRider = (trip: Pick<Trip, 'totalCost' | 'seats'>): number =>
  Math.ceil(trip.totalCost / (trip.seats + 1));

export const seatsLeft = (trip: Pick<Trip, 'seats' | 'riders'>): number => Math.max(0, trip.seats - trip.riders.length);

const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** "dallas" matches "Dallas, TX"; an empty query matches everything. */
export const goesTo = (trip: Pick<Trip, 'to'>, query: string): boolean => normalize(trip.to).includes(normalize(query));

/** Trips on or after `today`, soonest first. */
export const upcoming = (trips: Trip[], today: string): Trip[] =>
  trips.filter((t) => t.date >= today).sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));

/** Northwestern students already heading to a destination by shared ride: drivers plus riders. */
export const studentsGoing = (trips: Trip[], destination: string): number =>
  destination.trim() ? trips.filter((t) => goesTo(t, destination)).reduce((n, t) => n + 1 + t.riders.length, 0) : 0;

export type TripRole = 'driver' | 'rider' | null;

export const roleIn = (trip: Trip, email: string): TripRole =>
  trip.driverEmail === email ? 'driver' : trip.riders.includes(email) ? 'rider' : null;
