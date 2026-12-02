import type { Trip } from '../types';
import { goesTo, roleIn, seatsLeft, sharePerRider, studentsGoing, upcoming } from './trips';

const trip = (over: Partial<Trip>): Trip => ({
  id: 't', from: 'Evanston', to: 'Dallas, TX', date: '2026-12-18', time: '08:00', seats: 2, riders: [],
  totalCost: 180, driverEmail: 'jordan@u.northwestern.edu', driverName: 'Jordan', note: '', ...over,
});

describe('sharePerRider', () => {
  it('splits the drive across riders and the driver', () => {
    expect(sharePerRider({ totalCost: 180, seats: 2 })).toBe(60);
  });
  it('rounds up so the driver is never short', () => {
    expect(sharePerRider({ totalCost: 100, seats: 2 })).toBe(34);
  });
});

describe('seatsLeft', () => {
  it('subtracts riders from seats offered', () => {
    expect(seatsLeft(trip({ seats: 3, riders: ['a@u.northwestern.edu'] }))).toBe(2);
  });
});

describe('goesTo', () => {
  it('ignores case and punctuation', () => {
    expect(goesTo(trip({ to: 'Dallas, TX' }), 'dallas tx')).toBe(true);
    expect(goesTo(trip({ to: 'Dallas, TX' }), 'Austin')).toBe(false);
  });
});

describe('upcoming', () => {
  it('drops past trips and sorts by date then time', () => {
    const trips = [
      trip({ id: 'late', date: '2026-12-20' }),
      trip({ id: 'past', date: '2026-11-30' }),
      trip({ id: 'early-pm', date: '2026-12-18', time: '15:00' }),
      trip({ id: 'early-am', date: '2026-12-18', time: '07:00' }),
    ];
    expect(upcoming(trips, '2026-12-01').map((t) => t.id)).toEqual(['early-am', 'early-pm', 'late']);
  });
});

describe('studentsGoing', () => {
  it('counts drivers and riders on matching trips', () => {
    const trips = [trip({ riders: ['a@u.northwestern.edu'] }), trip({ to: 'Austin, TX' })];
    expect(studentsGoing(trips, 'Dallas')).toBe(2);
  });
  it('is zero without a destination', () => {
    expect(studentsGoing([trip({})], ' ')).toBe(0);
  });
});

describe('roleIn', () => {
  it('tells drivers, riders and others apart', () => {
    const t = trip({ riders: ['mei@u.northwestern.edu'] });
    expect(roleIn(t, 'jordan@u.northwestern.edu')).toBe('driver');
    expect(roleIn(t, 'mei@u.northwestern.edu')).toBe('rider');
    expect(roleIn(t, 'sam@u.northwestern.edu')).toBeNull();
  });
});
