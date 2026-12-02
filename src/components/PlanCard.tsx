import { useState } from 'react';
import { useUser } from '../hooks/auth';
import { useProfiles } from '../hooks/live';
import { cancelPlan, joinPlan, leavePlan } from '../services/data';
import { PLAN_KINDS, type Plan } from '../types';
import { dollars, netId, showDay, showTime } from '../utilities/format';
import { breakLine, roleInPlan, sharedInterests, spotsLeft } from '../utilities/plans';
import { Button, Pill } from './ui';
import { VerifiedBadge } from './VerifiedBadge';

export const PlanCard = ({ plan }: { plan: Plan }) => {
  const user = useUser();
  const profiles = useProfiles();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const role = roleInPlan(plan, user.email);
  const left = spotsLeft(plan);
  const host = profiles.get(plan.hostEmail);
  const me = profiles.get(user.email);
  const nameOf = (email: string) => (email === user.email ? 'You' : (profiles.get(email)?.name ?? netId(email)));
  const everyoneElse = [plan.hostEmail, ...plan.going].filter((e) => e !== user.email);
  const inCommon = role === 'host' ? [] : sharedInterests(me, host);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      console.error(e);
      setError('That didn’t go through. The plan may have just filled up.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <article
      aria-label={plan.title}
      className={`flex flex-col gap-3 rounded-xl border border-line bg-surface p-4 ${plan.cancelled ? 'opacity-75' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-3">{PLAN_KINDS[plan.kind]}</p>
          <h2 className="text-lg font-semibold">{plan.title}</h2>
          <p className="text-sm text-ink-2">
            {showDay(plan.date)}
            {plan.time && ` · ${showTime(plan.time)}`}
            {plan.place && ` · ${plan.place}`}
          </p>
        </div>
        <p className={`shrink-0 text-lg font-semibold ${plan.cancelled ? 'text-ink-3 line-through' : 'text-accent'}`}>
          {plan.cost ? `~${dollars(plan.cost)}` : 'Free'}
        </p>
      </div>

      <div className="flex flex-col gap-1 rounded-lg bg-canvas px-3 py-2">
        <p className="flex flex-wrap items-center gap-x-2 text-sm">
          <span>
            Hosted by <span className="font-medium">{role === 'host' ? 'you' : (host?.name ?? plan.hostName)}</span>
          </span>
          <VerifiedBadge />
        </p>
        {host && <p className="text-xs text-ink-2">{[host.year, host.major, breakLine(host)].filter(Boolean).join(' · ')}</p>}
        {inCommon.length > 0 && <p className="text-xs text-accent">You’re both into {inCommon.join(', ')}</p>}
      </div>

      {plan.note && <p className="text-sm">{plan.note}</p>}

      <div className="text-sm">
        {plan.going.length ? (
          <>
            <p className="text-xs font-medium text-ink-2">Going</p>
            <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
              {plan.going.map((email) => (
                <li key={email}>
                  {nameOf(email)}
                  {profiles.get(email) && <span className="text-ink-3"> · {profiles.get(email)!.year}</span>}
                </li>
              ))}
            </ul>
          </>
        ) : (
          !plan.cancelled && <p className="text-xs text-ink-2">Nobody else yet. Be the first.</p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {plan.cancelled ? (
          <Pill>Cancelled</Pill>
        ) : (
          <Pill tone={left ? 'good' : 'plain'}>{left === Infinity ? 'Open to all' : left ? `${left} spot${left === 1 ? '' : 's'} left` : 'Full'}</Pill>
        )}
        {role === 'host' && <Pill tone="accent">Your plan</Pill>}
        {role === 'going' && !plan.cancelled && <Pill tone="accent">You’re going</Pill>}
        <span className="ml-auto flex flex-wrap gap-2">
          {role === null && !plan.cancelled && (
            <Button small variant="primary" disabled={busy || !left} onClick={() => run(() => joinPlan(plan.id, user.email))}>
              I’m in
            </Button>
          )}
          {role === 'going' && (
            <Button small disabled={busy} onClick={() => run(() => leavePlan(plan.id, user.email))}>
              {plan.cancelled ? 'Remove' : 'Can’t make it'}
            </Button>
          )}
          {role === 'host' && !plan.cancelled && (
            <Button
              small
              variant="danger"
              disabled={busy}
              onClick={() => confirm('Cancel this plan? Everyone going will see that it’s cancelled.') && run(() => cancelPlan(plan.id))}
            >
              Cancel plan
            </Button>
          )}
        </span>
      </div>

      {role !== null && !plan.cancelled && everyoneElse.length > 0 && (
        <p className="text-xs text-ink-2">
          Sort out the details:{' '}
          <a
            className="font-medium text-accent underline"
            href={`mailto:${everyoneElse.join(',')}?subject=${encodeURIComponent(`${plan.title}, ${showDay(plan.date)}`)}`}
          >
            email the group
          </a>{' '}
          ({everyoneElse.join(', ')})
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </article>
  );
};
