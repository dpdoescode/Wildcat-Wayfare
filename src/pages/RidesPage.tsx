import { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { TripCard } from '../components/TripCard';
import { buttonClass, Empty, ErrorNote, Field, Loading, Notice, PageTitle } from '../components/ui';
import { useUser } from '../hooks/auth';
import { useTrips } from '../hooks/live';
import { localDay } from '../utilities/format';
import { roleIn, seatsLeft, touches, tripUpdate } from '../utilities/trips';

const TONES = { danger: 'text-danger', accent: 'text-accent', plain: 'text-ink-2' } as const;

export const RidesPage = () => {
  const user = useUser();
  const trips = useTrips();
  // A trip plan links here as /rides?to=Madison to show rides to its town.
  const [params] = useSearchParams();
  const [search, setSearch] = useState(() => params.get('to') ?? '');
  const [openOnly, setOpenOnly] = useState(false);
  const posted = (useLocation().state as { posted?: string } | null)?.posted;
  const today = localDay();

  const all = trips.status === 'ready' ? trips.data : [];
  const mine = all.filter((t) => roleIn(t, user.email) !== null);
  const others = all.filter((t) => !t.cancelled && roleIn(t, user.email) === null);
  const shown = others.filter((t) => touches(t, search) && (!openOnly || seatsLeft(t) > 0));

  return (
    <>
      <PageTitle title="Rides">
        <Link to="/rides/new" className={buttonClass('primary')}>
          Offer a ride
        </Link>
      </PageTitle>
      <p className="-mt-2 text-ink-2">Share the drive with other students heading the same way, and split the gas.</p>
      {posted && <Notice>Your ride is posted: {posted}. Riders can join it now.</Notice>}
      {trips.status === 'loading' && <Loading />}
      {trips.status === 'error' && <ErrorNote />}

      {mine.length > 0 && (
        <section aria-labelledby="your-rides" className="flex flex-col gap-3">
          <h2 id="your-rides" className="text-lg font-semibold">
            Your rides
          </h2>
          {mine.map((t) => {
            const update = tripUpdate(t, user.email, today);
            return (
              <div key={t.id} className="flex flex-col gap-1">
                <p role={update.tone === 'danger' ? 'alert' : undefined} className={`text-sm font-medium ${TONES[update.tone]}`}>
                  {update.text}
                </p>
                <TripCard trip={t} />
              </div>
            );
          })}
        </section>
      )}

      {trips.status === 'ready' && (
        <section aria-labelledby="find-a-ride" className="flex flex-col gap-3">
          {mine.length > 0 && (
            <h2 id="find-a-ride" className="text-lg font-semibold">
              Find a ride
            </h2>
          )}
          <div className="flex flex-wrap items-end gap-4">
            <Field
              label="City"
              type="search"
              placeholder="Madison, Detroit, Evanston…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="min-w-56 flex-1"
              hint="Matches where a ride starts or ends. Search “Evanston” for rides back to campus."
            />
            <label className="flex h-10 items-center gap-2 self-start pt-6 text-sm">
              <input type="checkbox" checked={openOnly} onChange={(e) => setOpenOnly(e.target.checked)} className="size-4 accent-accent" />
              Open seats only
            </label>
          </div>
          {shown.length ? (
            <div className="flex flex-col gap-3">
              {shown.map((t) => (
                <TripCard key={t.id} trip={t} />
              ))}
            </div>
          ) : (
            <Empty>
              {others.length ? 'No rides match that yet.' : 'No upcoming rides yet.'} Driving home for break?{' '}
              <Link to="/rides/new" className="font-medium text-accent underline">
                Offer your empty seats
              </Link>{' '}
              and get gas money back.
            </Empty>
          )}
        </section>
      )}
    </>
  );
};
