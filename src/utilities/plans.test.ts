import type { Plan, Profile } from '../types';
import { breakLine, planUpdate, roleInPlan, samePlace, sharedInterests, spotsLeft } from './plans';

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
