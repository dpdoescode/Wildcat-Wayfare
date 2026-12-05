import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { PlanCard } from '../components/PlanCard';
import { buttonClass, Empty, ErrorNote, Loading, Notice, PageTitle } from '../components/ui';
import { useUser } from '../hooks/auth';
import { usePlans, useProfiles, useTrips } from '../hooks/live';
import { PLAN_KINDS, type PlanKind } from '../types';
import { localDay } from '../utilities/format';
import { breakLine, planUpdate, ridesToPlan, roleInPlan, samePlace } from '../utilities/plans';

const TONES = { danger: 'text-danger', accent: 'text-accent', plain: 'text-ink-2' } as const;
const FILTERS: { value: PlanKind | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  ...Object.entries(PLAN_KINDS).map(([value, label]) => ({ value: value as PlanKind, label })),
];

export const PlansPage = () => {
  const user = useUser();
  const profiles = useProfiles();
  const plans = usePlans();
  const trips = useTrips();
  const [kind, setKind] = useState<PlanKind | 'all'>('all');
  const { posted, edited } = (useLocation().state as { posted?: string; edited?: string } | null) ?? {};
  const today = localDay();
  const me = profiles.get(user.email);

  const all = plans.status === 'ready' ? plans.data : [];
  const mine = all.filter((p) => roleInPlan(p, user.email) !== null);
  const others = all.filter((p) => !p.cancelled && roleInPlan(p, user.email) === null);
  const shown = others.filter((p) => kind === 'all' || p.kind === kind);
  // Rides only matter for trips away. Until they load (or if they fail), trip plans just don't show rides.
  const rides = trips.status === 'ready' ? trips.data : null;
  const ridesFor = (p: (typeof all)[number]) => (p.kind === 'trip' && rides ? ridesToPlan(p, rides) : undefined);
  const nearby = [...profiles.values()].filter((p) => p.email !== user.email && p.listed && samePlace(me, p)).length;

  return (
    <>
      <PageTitle title="Break plans">
        <Link to="/plans/new" className={buttonClass('primary')}>
          Start a plan
        </Link>
      </PageTitle>
      {posted && <Notice>“{posted}” is posted. People can join it now.</Notice>}
      {edited && <Notice>Saved your changes to “{edited}”.</Notice>}

      <Link
        to="/people"
        className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-accent-soft px-4 py-3 text-accent hover:bg-hover"
      >
        <span>
          <span className="font-semibold">{breakLine(me) || 'Your break'}</span>
          {' · '}
          {nearby
            ? `${nearby} other student${nearby === 1 ? '' : 's'} will be there too`
            : 'Nobody else has said they’ll be there yet'}
        </span>
        <span className="text-sm font-medium underline">See who’s around</span>
      </Link>

      {plans.status === 'loading' && <Loading />}
      {plans.status === 'error' && <ErrorNote />}

      {mine.length > 0 && (
        <section aria-labelledby="your-plans" className="flex flex-col gap-3">
          <h2 id="your-plans" className="text-lg font-semibold">
            Your plans
          </h2>
          {mine.map((p) => {
            const update = planUpdate(p, user.email, today);
            return (
              <div key={p.id} className="flex flex-col gap-1">
                <p role={update.tone === 'danger' ? 'alert' : undefined} className={`text-sm font-medium ${TONES[update.tone]}`}>
                  {update.text}
                </p>
                <PlanCard plan={p} rides={ridesFor(p)} />
              </div>
            );
          })}
        </section>
      )}

      {plans.status === 'ready' && (
        <section aria-labelledby="join-a-plan" className="flex flex-col gap-3">
          <h2 id="join-a-plan" className="text-lg font-semibold">
            Join a plan
          </h2>
          <div role="group" aria-label="Kind of plan" className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                aria-pressed={kind === f.value}
                onClick={() => setKind(f.value)}
                className={`rounded-full border px-3 py-1 text-sm ${
                  kind === f.value ? 'border-accent bg-accent-soft text-accent' : 'border-line-strong text-ink-2 hover:bg-hover'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          {shown.length ? (
            <div className="flex flex-col gap-3">
              {shown.map((p) => (
                <PlanCard key={p.id} plan={p} rides={ridesFor(p)} />
              ))}
            </div>
          ) : (
            <Empty>
              {others.length ? 'Nothing like that yet.' : 'No plans yet.'} Got an idea? A movie, a day in Chicago, a road trip?{' '}
              <Link to="/plans/new" className="font-medium text-accent underline">
                Start a plan
              </Link>{' '}
              and see who’s in.
            </Empty>
          )}
        </section>
      )}
    </>
  );
};
