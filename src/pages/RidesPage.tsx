import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { TripCard } from '../components/TripCard';
import { buttonClass, Empty, ErrorNote, Field, Loading, Notice, PageTitle } from '../components/ui';
import { useTrips } from '../hooks/live';
import { goesTo, seatsLeft } from '../utilities/trips';

export const RidesPage = () => {
  const trips = useTrips();
  const [destination, setDestination] = useState('');
  const [openOnly, setOpenOnly] = useState(false);
  const posted = (useLocation().state as { posted?: string } | null)?.posted;

  const shown =
    trips.status === 'ready'
      ? trips.data.filter((t) => goesTo(t, destination) && (!openOnly || seatsLeft(t) > 0))
      : [];

  return (
    <>
      <PageTitle title="Rides">
        <Link to="/post" className={buttonClass('primary')}>
          Post a trip
        </Link>
      </PageTitle>
      {posted && <Notice>Your trip to {posted} is posted. Riders can join it now.</Notice>}
      <div className="flex flex-wrap items-end gap-4">
        <Field
          label="Going to"
          type="search"
          placeholder="Any destination"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          className="min-w-56 flex-1"
        />
        <label className="flex h-10 items-center gap-2 text-sm">
          <input type="checkbox" checked={openOnly} onChange={(e) => setOpenOnly(e.target.checked)} className="size-4 accent-accent" />
          Open seats only
        </label>
      </div>
      {trips.status === 'loading' && <Loading />}
      {trips.status === 'error' && <ErrorNote />}
      {trips.status === 'ready' &&
        (shown.length ? (
          <div className="flex flex-col gap-3">
            {shown.map((t) => (
              <TripCard key={t.id} trip={t} />
            ))}
          </div>
        ) : (
          <Empty>
            {trips.data.length ? 'No trips match that yet.' : 'No upcoming trips yet.'} Driving somewhere?{' '}
            <Link to="/post" className="font-medium text-accent underline">
              Post a trip
            </Link>{' '}
            and split the gas.
          </Empty>
        ))}
    </>
  );
};
