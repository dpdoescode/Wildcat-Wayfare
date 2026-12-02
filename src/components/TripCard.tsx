import { useState } from 'react';
import { useUser } from '../hooks/auth';
import { cancelTrip, joinTrip, leaveTrip } from '../services/data';
import type { Trip } from '../types';
import { dollars, netId, showDay, showTime } from '../utilities/format';
import { roleIn, seatsLeft, sharePerRider } from '../utilities/trips';
import { Button, Pill } from './ui';

export const TripCard = ({ trip }: { trip: Trip }) => {
  const user = useUser();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const role = roleIn(trip, user.email);
  const left = seatsLeft(trip);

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

  return (
    <article aria-label={`${trip.from} to ${trip.to}`} className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold">
            {trip.from} → {trip.to}
          </h2>
          <p className="text-sm text-ink-2">
            {showDay(trip.date)}
            {trip.time && ` · ${showTime(trip.time)}`} · driven by {trip.driverName}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-xl font-semibold text-accent">{dollars(sharePerRider(trip))}</p>
          <p className="text-xs text-ink-2">per person</p>
        </div>
      </div>
      {trip.note && <p className="text-sm">{trip.note}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <Pill tone={left ? 'good' : 'plain'}>{left ? `${left} of ${trip.seats} seats open` : 'Full'}</Pill>
        {role === 'driver' && <Pill tone="accent">Your trip</Pill>}
        {role === 'rider' && <Pill tone="accent">You’re riding</Pill>}
        <span className="ml-auto flex gap-2">
          {role === null && (
            <Button small variant="primary" disabled={busy || !left} onClick={() => run(() => joinTrip(trip.id, user.email))}>
              Join ride
            </Button>
          )}
          {role === 'rider' && (
            <Button small disabled={busy} onClick={() => run(() => leaveTrip(trip.id, user.email))}>
              Leave ride
            </Button>
          )}
          {role === 'driver' && (
            <Button
              small
              variant="danger"
              disabled={busy}
              onClick={() => confirm('Cancel this trip for everyone?') && run(() => cancelTrip(trip.id))}
            >
              Cancel trip
            </Button>
          )}
        </span>
      </div>
      {role === 'rider' && <p className="text-xs text-ink-2">Plan the pickup with the driver at {trip.driverEmail}.</p>}
      {role === 'driver' && (
        <p className="text-xs text-ink-2">
          {trip.riders.length ? `Riders: ${trip.riders.join(', ')}` : 'No riders yet.'}
        </p>
      )}
      {role === null && trip.riders.length > 0 && (
        <p className="text-xs text-ink-2">Riding: {trip.riders.map(netId).join(', ')}</p>
      )}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </article>
  );
};
