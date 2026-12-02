import { useState } from 'react';
import { Link } from 'react-router';
import { Card, ErrorNote, Field, Loading, Meter, PageTitle, Pill } from '../components/ui';
import { useUser } from '../hooks/auth';
import { useBudget, useEvents, useTrips } from '../hooks/live';
import { track } from '../services/analytics';
import { saveBudget } from '../services/data';
import type { Budget, QuoteMode, Trip } from '../types';
import { dollars, showDay } from '../utilities/format';
import { goesTo, roleIn, seatsLeft, sharePerRider, studentsGoing } from '../utilities/trips';

const MODES: { mode: QuoteMode; label: string }[] = [
  { mode: 'flight', label: 'Flight' },
  { mode: 'train', label: 'Train' },
  { mode: 'bus', label: 'Bus' },
];

interface Option {
  key: string;
  label: string;
  detail: string;
  cost: number | null;
  action?: React.ReactNode;
}

const CompareView = ({ initial, trips, eventCount }: { initial: Budget; trips: Trip[]; eventCount: number }) => {
  const user = useUser();
  const [budget, setBudget] = useState(initial);
  const [saveError, setSaveError] = useState(false);

  const persist = (next: Budget) => {
    setBudget(next);
    saveBudget(user.uid, next).then(
      () => setSaveError(false),
      (e) => {
        console.error(e);
        setSaveError(true);
      },
    );
  };

  const destination = budget.destination.trim();
  const rides = destination
    ? trips
        .filter((t) => goesTo(t, destination) && (seatsLeft(t) > 0 || roleIn(t, user.email) !== null))
        .sort((a, b) => sharePerRider(a) - sharePerRider(b))
        .slice(0, 3)
    : [];
  const going = studentsGoing(trips, destination);

  const options: Option[] = [
    ...rides.map((t) => ({
      key: t.id,
      label: 'Shared ride',
      detail: `${showDay(t.date)} with ${t.driverName} · ${seatsLeft(t)} seat${seatsLeft(t) === 1 ? '' : 's'} open`,
      cost: sharePerRider(t),
      action: roleIn(t, user.email) ? <Pill tone="accent">You’re on this ride</Pill> : undefined,
    })),
    ...MODES.map(({ mode, label }) => ({
      key: mode,
      label,
      detail: budget.quotes[mode] === undefined ? 'Add the fare you found below' : 'Your quote, door to door',
      cost: budget.quotes[mode] ?? null,
    })),
    {
      key: 'stay',
      label: 'Stay on campus',
      detail: `${eventCount} free or cheap thing${eventCount === 1 ? '' : 's'} to do over break`,
      cost: 0,
      action: (
        <Link to="/stay" className="text-sm font-medium text-accent underline">
          See what’s on
        </Link>
      ),
    },
  ];
  const priced = options.filter((o) => o.cost !== null).sort((a, b) => a.cost! - b.cost!);
  const unpriced = options.filter((o) => o.cost === null);
  const max = Math.max(1, ...priced.map((o) => o.cost!));

  return (
    <>
      <Card className="flex flex-col gap-4">
        <Field
          label="Where are you going?"
          placeholder="Dallas, TX"
          maxLength={80}
          value={budget.destination}
          onChange={(e) => setBudget({ ...budget, destination: e.target.value })}
          onBlur={() => {
            if (budget.destination.trim() && budget.destination !== initial.destination) track({ name: 'compare_routes' });
            persist(budget);
          }}
        />
        {destination && (
          <p className="text-sm text-ink-2" aria-live="polite">
            {going
              ? `${going} Northwestern student${going === 1 ? ' is' : 's are'} heading to ${destination} by shared ride.`
              : `No shared rides to ${destination} yet.`}
          </p>
        )}
      </Card>

      {destination && (
        <section aria-label="Ways to get there" className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">Total cost per person</h2>
          <ul className="flex flex-col gap-2">
            {[...priced, ...unpriced].map((o) => (
              <li key={o.key} aria-label={o.label} className="flex flex-col gap-2 rounded-xl border border-line bg-surface p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="font-medium">{o.label}</p>
                    <p className="text-sm text-ink-2">{o.detail}</p>
                  </div>
                  <p className="text-lg font-semibold">{o.cost === null ? '—' : o.cost === 0 ? 'Free' : dollars(o.cost)}</p>
                </div>
                {o.cost !== null && (
                  <Meter label={`${o.label} cost`} percent={(o.cost / max) * 100} tone={o === priced[0] ? 'good' : 'accent'} />
                )}
                {o.action}
              </li>
            ))}
          </ul>
        </section>
      )}

      {destination && (
        <Card className="flex flex-col gap-3">
          <h2 className="font-semibold">Fares you found</h2>
          <p className="text-sm text-ink-2">
            Wildcat Wayfare doesn’t look up ticket prices. Enter what you found, including getting to the airport or
            station, to compare it with shared rides.
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            {MODES.map(({ mode, label }) => (
              <Field
                key={mode}
                label={`${label} ($)`}
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                value={budget.quotes[mode] ?? ''}
                onChange={(e) => {
                  const quotes = { ...budget.quotes };
                  if (e.target.value === '') delete quotes[mode];
                  else quotes[mode] = Math.max(0, Math.round(Number(e.target.value)));
                  setBudget({ ...budget, quotes });
                }}
                onBlur={() => persist(budget)}
              />
            ))}
          </div>
        </Card>
      )}
      {saveError && <ErrorNote>Couldn’t save your changes. Check your connection.</ErrorNote>}
    </>
  );
};

export const ComparePage = () => {
  const user = useUser();
  const budget = useBudget(user.uid);
  const trips = useTrips();
  const events = useEvents();
  const states = [budget.status, trips.status, events.status];

  return (
    <>
      <PageTitle title="Compare routes" />
      {states.includes('error') && <ErrorNote />}
      {!states.includes('error') && states.includes('loading') && <Loading />}
      {budget.status === 'ready' && trips.status === 'ready' && events.status === 'ready' && (
        <CompareView initial={budget.data} trips={trips.data} eventCount={events.data.length} />
      )}
    </>
  );
};
