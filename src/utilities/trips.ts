import type { Trip } from '../types';

/**
 * What each rider pays: the cost split across a full car (riders plus the driver), rounded up.
 * It is fixed when the trip is posted. If seats stay empty, the driver covers the difference, so a rider's price never goes up.
 */
export const sharePerRider = (trip: Pick<Trip, 'totalCost' | 'seats'>): number =>
  Math.ceil(trip.totalCost / (trip.seats + 1));

/** What the driver gets back if every seat fills. */
export const driverGetsBack = (trip: Pick<Trip, 'totalCost' | 'seats'>): number => sharePerRider(trip) * trip.seats;

export const seatsLeft = (trip: Pick<Trip, 'seats' | 'riders'>): number => Math.max(0, trip.seats - trip.riders.length);

const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** "madison" matches a trip to or from "Madison, WI"; an empty query matches everything. */
export const touches = (trip: Pick<Trip, 'from' | 'to'>, query: string): boolean => {
  const q = normalize(query);
  return normalize(trip.to).includes(q) || normalize(trip.from).includes(q);
};

/** Trips on or after `today`, soonest first. */
export const upcoming = (trips: Trip[], today: string): Trip[] =>
  trips.filter((t) => t.date >= today).sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));

export type TripRole = 'driver' | 'rider' | null;

export const roleIn = (trip: Trip, email: string): TripRole =>
  trip.driverEmail === email ? 'driver' : trip.riders.includes(email) ? 'rider' : null;

/** Whole days from `today` to `day`, both "YYYY-MM-DD". */
export const daysUntil = (day: string, today: string): number => {
  const at = (d: string) => {
    const [y, m, dd] = d.split('-').map(Number);
    return Date.UTC(y, m - 1, dd);
  };
  return Math.round((at(day) - at(today)) / 86_400_000);
};

/** The one thing worth telling you about a ride you're on, for the "Your rides" list. */
export const tripUpdate = (trip: Trip, email: string, today: string): { text: string; tone: 'danger' | 'accent' | 'plain' } => {
  const role = roleIn(trip, email);
  if (trip.cancelled) {
    return role === 'driver'
      ? { text: 'You cancelled this trip.', tone: 'plain' }
      : { text: 'The driver cancelled this trip. Find another ride below.', tone: 'danger' };
  }
  const days = daysUntil(trip.date, today);
  const when = days === 0 ? 'Leaves today' : days === 1 ? 'Leaves tomorrow' : null;
  if (role === 'driver') {
    const filled = `${trip.riders.length} of ${trip.seats} seat${trip.seats === 1 ? '' : 's'} filled`;
    return { text: when ? `${when} · ${filled}` : filled, tone: when ? 'accent' : 'plain' };
  }
  return when
    ? { text: `${when}. Confirm the pickup spot with your driver.`, tone: 'accent' }
    : { text: `You're riding. Leaves in ${days} days.`, tone: 'plain' };
};
