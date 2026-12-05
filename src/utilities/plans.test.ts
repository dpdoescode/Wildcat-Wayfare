import type { Plan, Profile, Trip } from '../types';
import { breakLine, planTown, planUpdate, ridesToPlan, roleInPlan, samePlace, sharedInterests, spotOptions, spotsLeft } from './plans';

const plan = (over: Partial<Plan>): Plan => ({
  id: 'p', title: 'Movie night', kind: 'campus', place: 'Norris', date: '2026-12-20', time: '19:00', spots: 4, cost: 0,
  note: '', hostEmail: 'sam@u.northwestern.edu', hostName: 'Sam', going: [], ...over,
});
const person = (over: Partial<Profile>): Profile => ({
  email: 'a@u.northwestern.edu', name: 'A', year: 'Junior', major: 'History', about: '', ...over,
});
const mei = 'mei@u.northwestern.edu';

describe('spotsLeft', () => {
  it('counts down from the spots offered', () => {
    expect(spotsLeft(plan({ spots: 4, going: [mei] }))).toBe(3);
  });
  it('treats 0 spots as no limit', () => {
    expect(spotsLeft(plan({ spots: 0, going: [mei] }))).toBe(Infinity);
  });
});

describe('roleInPlan', () => {
  it('tells hosts, guests and others apart', () => {
    const p = plan({ going: [mei] });
    expect(roleInPlan(p, 'sam@u.northwestern.edu')).toBe('host');
    expect(roleInPlan(p, mei)).toBe('going');
    expect(roleInPlan(p, 'x@u.northwestern.edu')).toBeNull();
  });
});

describe('planUpdate', () => {
  it('warns guests when the host cancels', () => {
    expect(planUpdate(plan({ going: [mei], cancelled: true }), mei, '2026-12-01').tone).toBe('danger');
  });
  it('tells the host how many are coming', () => {
    expect(planUpdate(plan({ going: [mei] }), 'sam@u.northwestern.edu', '2026-12-19').text).toBe('Tomorrow · 1 going besides you');
  });
});

describe('people helpers', () => {
  it('finds shared interests', () => {
    expect(sharedInterests(person({ interests: ['Food', 'Movies'] }), person({ interests: ['Movies', 'Games'] }))).toEqual(['Movies']);
  });
  it('matches people staying on campus, or headed to the same city', () => {
    expect(samePlace(person({ breakStatus: 'staying' }), person({ breakStatus: 'staying' }))).toBe(true);
    expect(samePlace(person({ breakStatus: 'staying' }), person({ breakStatus: 'home', breakPlace: 'Evanston' }))).toBe(false);
    expect(samePlace(person({ breakStatus: 'home', breakPlace: 'Detroit, MI' }), person({ breakStatus: 'traveling', breakPlace: 'detroit' }))).toBe(true);
    expect(samePlace(person({}), person({ breakStatus: 'staying' }))).toBe(false);
  });
  it('describes where someone will be', () => {
    expect(breakLine(person({ breakStatus: 'home', breakPlace: 'Madison, WI' }))).toBe('Going home to Madison, WI');
    expect(breakLine(person({ breakStatus: 'staying' }))).toBe('Staying on campus');
    expect(breakLine(person({}))).toBe('');
  });
});

describe('trip plans and rides', () => {
  const ride = (over: Partial<Trip>): Trip => ({
    id: 't', from: 'Evanston', to: 'Madison, WI', date: '2026-12-20', time: '', seats: 2, riders: [], totalCost: 45,
    driverEmail: 'jordan@u.northwestern.edu', driverName: 'Jordan', note: '', ...over,
  });
  const hike = plan({ kind: 'trip', place: 'Madison, WI', date: '2026-12-20' });

  it('names the town a plan is in', () => {
    expect(planTown(plan({ place: 'Baraboo, WI' }))).toBe('Baraboo');
    expect(planTown(plan({ place: '' }))).toBe('');
  });
  it('finds rides to the town on the day or a few days before', () => {
    const onTheDay = ride({ id: 'a', date: '2026-12-20' });
    const threeBefore = ride({ id: 'b', date: '2026-12-17' });
    expect(ridesToPlan(hike, [onTheDay, threeBefore]).map((t) => t.id)).toEqual(['a', 'b']);
  });
  it('skips rides that are too early, too late, cancelled, or going elsewhere', () => {
    const rides = [
      ride({ date: '2026-12-16' }),
      ride({ date: '2026-12-21' }),
      ride({ cancelled: true }),
      ride({ to: 'Detroit, MI' }),
      ride({ from: 'Madison, WI', to: 'Evanston' }),
    ];
    expect(ridesToPlan(hike, rides)).toEqual([]);
  });
  it('matches the town loosely, and finds nothing without a place', () => {
    expect(ridesToPlan(plan({ kind: 'trip', place: 'madison', date: '2026-12-20' }), [ride({})])).toHaveLength(1);
    expect(ridesToPlan(plan({ kind: 'trip', place: '', date: '2026-12-20' }), [ride({})])).toEqual([]);
  });
});

describe('spotOptions', () => {
  const values = (options: { value: string }[]) => options.map((o) => Number(o.value));
  it('offers no limit and the usual counts for a new plan', () => {
    expect(values(spotOptions())).toEqual([0, 1, 2, 3, 4, 5, 6, 8, 10, 15, 20]);
  });
  it('never offers fewer spots than people already going', () => {
    expect(values(spotOptions(7))).toEqual([0, 7, 8, 10, 15, 20]);
  });
  it('keeps the plan’s current count even if it isn’t a usual one', () => {
    expect(values(spotOptions(0, 12))).toContain(12);
  });
});
