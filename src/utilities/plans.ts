import type { Plan, Profile } from '../types';
import { daysUntil } from './trips';

export const spotsLeft = (plan: Pick<Plan, 'spots' | 'going'>): number =>
  plan.spots === 0 ? Infinity : Math.max(0, plan.spots - plan.going.length);

export type PlanRole = 'host' | 'going' | null;

export const roleInPlan = (plan: Plan, email: string): PlanRole =>
  plan.hostEmail === email ? 'host' : plan.going.includes(email) ? 'going' : null;

/** The one thing worth telling you about a plan you're in, for the "Your plans" list. */
export const planUpdate = (plan: Plan, email: string, today: string): { text: string; tone: 'danger' | 'accent' | 'plain' } => {
  const role = roleInPlan(plan, email);
  if (plan.cancelled) {
    return role === 'host'
      ? { text: 'You cancelled this plan.', tone: 'plain' }
      : { text: 'The host cancelled this plan.', tone: 'danger' };
  }
  const days = daysUntil(plan.date, today);
  const when = days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`;
  const count = plan.going.length;
  if (role === 'host') {
    return { text: `${when} · ${count ? `${count} going besides you` : 'Nobody has joined yet'}`, tone: days <= 1 ? 'accent' : 'plain' };
  }
  return { text: `${when} · You're going`, tone: days <= 1 ? 'accent' : 'plain' };
};

/** Interests two people share, in the order of the first person's list. */
export const sharedInterests = (a: Profile | undefined, b: Profile | undefined): string[] =>
  (a?.interests ?? []).filter((i) => (b?.interests ?? []).includes(i));

const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** Whether two people will be in the same place over break: both on campus, or both in the same city. */
export const samePlace = (a: Profile | undefined, b: Profile | undefined): boolean => {
  if (!a?.breakStatus || !b?.breakStatus) return false;
  if (a.breakStatus === 'staying' || b.breakStatus === 'staying') return a.breakStatus === b.breakStatus;
  const pa = normalize(a.breakPlace ?? '');
  const pb = normalize(b.breakPlace ?? '');
  return !!pa && !!pb && (pa.includes(pb) || pb.includes(pa));
};

/** "Staying on campus", "Going home to Madison, WI", "Traveling to Denver". */
export const breakLine = (p: Profile | undefined): string => {
  if (!p?.breakStatus) return '';
  if (p.breakStatus === 'staying') return 'Staying on campus';
  const place = p.breakPlace?.trim();
  if (p.breakStatus === 'home') return place ? `Going home to ${place}` : 'Going home';
  return place ? `Traveling to ${place}` : 'Traveling';
};
