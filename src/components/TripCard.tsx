import { useState } from 'react';
import { useUser } from '../hooks/auth';
import { useProfiles } from '../hooks/live';
import { track } from '../services/analytics';
import { cancelTrip, joinTrip, leaveTrip } from '../services/data';
import type { Profile, Trip } from '../types';
import { dollars, netId, showDay, showTime } from '../utilities/format';
import { roleIn, seatsLeft, sharePerRider } from '../utilities/trips';
import { Button, Pill } from './ui';

/** "Junior · Economics", or nothing if the person hasn't filled in a profile. */
const aboutLine = (p: Profile | undefined) => (p ? `${p.year} · ${p.major}` : '');

const VerifiedBadge = () => (
  <span className="inline-flex items-center gap-1 text-xs font-medium text-good" title="Signed in with a Northwestern Google account">
    <svg aria-hidden viewBox="0 0 16 16" className="size-3.5 fill-current">
      <path d="M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0Zm3.7 5.7-4.5 4.6a1 1 0 0 1-1.4 0L4.3 8.8a1 1 0 1 1 1.4-1.4l.8.8 3.8-3.9a1 1 0 0 1 1.4 1.4Z" />
    </svg>
    Verified NU student
  </span>
);

/** Plain-text trip details a rider can send to a friend or family member. */
const tripSummary = (trip: Trip, driver: string, riders: string[]) =>
  [
    `I'm riding with Wildcat Wayfare: ${trip.from} → ${trip.to}`,
    `${showDay(trip.date)}${trip.time ? ` at ${showTime(trip.time)}` : ''}`,
    `Driver: ${driver} (${trip.driverEmail})`,
    trip.car ? `Car: ${trip.car}` : '',
    riders.length ? `Also in the car: ${riders.join(', ')}` : '',
  ]
    .filter(Boolean)
    .join('\n');

export const TripCard = ({ trip }: { trip: Trip }) => {
  const user = useUser();
  const profiles = useProfiles();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shared, setShared] = useState(false);
  const role = roleIn(trip, user.email);
  const left = seatsLeft(trip);
  const driver = profiles.get(trip.driverEmail);
  const driverName = driver?.name ?? trip.driverName;
  const nameOf = (email: string) => profiles.get(email)?.name ?? netId(email);
  const inCar = role !== null;
  const everyoneElse = [trip.driverEmail, ...trip.riders].filter((e) => e !== user.email);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      console.error(e);
      setError('That didn’t go through. Someone may have just taken the last seat.');
    } finally {
      setBusy(false);
    }
  };

  const share = async () => {
    const text = tripSummary(trip, driverName, trip.riders.filter((e) => e !== user.email).map(nameOf));
    track({ name: 'share_trip' });
    try {
      if (navigator.share) await navigator.share({ title: 'My ride', text });
      else {
        await navigator.clipboard.writeText(text);
        setShared(true);
      }
    } catch {
      // Closing the share sheet is not an error worth showing.
    }
  };

  return (
    <article
      aria-label={`${trip.from} to ${trip.to}`}
      className={`flex flex-col gap-3 rounded-xl border border-line bg-surface p-4 ${trip.cancelled ? 'opacity-75' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold">
            {trip.from} → {trip.to}
          </h2>
          <p className="text-sm text-ink-2">
            {showDay(trip.date)}
            {trip.time && ` · ${showTime(trip.time)}`}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className={`text-xl font-semibold ${trip.cancelled ? 'text-ink-3 line-through' : 'text-accent'}`}>
            {dollars(sharePerRider(trip))}
          </p>
          <p className="text-xs text-ink-2">per rider, fixed</p>
        </div>
      </div>

      <div className="flex flex-col gap-1 rounded-lg bg-canvas px-3 py-2">
        <p className="flex flex-wrap items-center gap-x-2 text-sm">
          <span>
            Driven by <span className="font-medium">{role === 'driver' ? 'you' : driverName}</span>
          </span>
          <VerifiedBadge />
        </p>
        {driver && <p className="text-xs text-ink-2">{aboutLine(driver)}</p>}
        {driver?.about && <p className="text-sm italic text-ink-2">“{driver.about}”</p>}
        {trip.car && <p className="text-xs text-ink-2">Car: {trip.car}</p>}
      </div>

      {trip.note && <p className="text-sm">{trip.note}</p>}

      <div className="text-sm">
        {trip.riders.length ? (
          <>
            <p className="text-xs font-medium text-ink-2">Already in the car</p>
            <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
              {trip.riders.map((email) => (
                <li key={email}>
                  {email === user.email ? 'You' : nameOf(email)}
                  {profiles.get(email) && <span className="text-ink-3"> · {profiles.get(email)!.year}</span>}
                </li>
              ))}
            </ul>
          </>
        ) : (
          !trip.cancelled && <p className="text-xs text-ink-2">No riders yet. Be the first.</p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {trip.cancelled ? (
          <Pill>Cancelled</Pill>
        ) : (
          <Pill tone={left ? 'good' : 'plain'}>{left ? `${left} of ${trip.seats} seats open` : 'Full'}</Pill>
        )}
        {role === 'driver' && <Pill tone="accent">Your trip</Pill>}
        {role === 'rider' && !trip.cancelled && <Pill tone="accent">You’re riding</Pill>}
        <span className="ml-auto flex flex-wrap gap-2">
          {inCar && !trip.cancelled && (
            <Button small onClick={share}>
              {shared ? 'Copied' : 'Share trip details'}
            </Button>
          )}
          {role === null && !trip.cancelled && (
            <Button small variant="primary" disabled={busy || !left} onClick={() => run(() => joinTrip(trip.id, user.email))}>
              Join ride
            </Button>
          )}
          {role === 'rider' && (
            <Button small disabled={busy} onClick={() => run(() => leaveTrip(trip.id, user.email))}>
              {trip.cancelled ? 'Remove' : 'Leave ride'}
            </Button>
          )}
          {role === 'driver' && !trip.cancelled && (
            <Button
              small
              variant="danger"
              disabled={busy}
              onClick={() => confirm('Cancel this trip? Your riders will see that it’s cancelled.') && run(() => cancelTrip(trip.id))}
            >
              Cancel trip
            </Button>
          )}
        </span>
      </div>

      {role === null && !trip.cancelled && (
        <p className="text-xs text-ink-2">
          Your price won’t go up if seats stay empty; the driver covers the rest. You’ll get everyone’s email once you join.
        </p>
      )}
      {inCar && !trip.cancelled && everyoneElse.length > 0 && (
        <p className="text-xs text-ink-2">
          Plan the pickup:{' '}
          <a className="font-medium text-accent underline" href={`mailto:${everyoneElse.join(',')}?subject=${encodeURIComponent(`Ride to ${trip.to}, ${showDay(trip.date)}`)}`}>
            email {role === 'driver' ? 'your riders' : 'the car'}
          </a>{' '}
          ({everyoneElse.join(', ')})
        </p>
      )}
      {shared && <p className="text-xs text-ink-2">Trip details copied. Paste them to a friend or family member.</p>}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </article>
  );
};
