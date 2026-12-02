import type { Trip } from '../types';
import { daysUntil, driverGetsBack, roleIn, seatsLeft, sharePerRider, touches, tripUpdate, upcoming } from './trips';

const trip = (over: Partial<Trip>): Trip => ({
  id: 't', from: 'Evanston', to: 'Madison, WI', date: '2026-12-18', time: '08:00', seats: 2, riders: [],
  totalCost: 90, driverEmail: 'jordan@u.northwestern.edu', driverName: 'Jordan', note: '', ...over,
});

describe('sharePerRider', () => {
  it('splits the drive across a full car, driver included', () => {
    expect(sharePerRider({ totalCost: 90, seats: 2 })).toBe(30);
  });
  it('rounds up so the driver is never short', () => {
    expect(sharePerRider({ totalCost: 100, seats: 2 })).toBe(34);
  });
  it('tells the driver what a full car pays back', () => {
    expect(driverGetsBack({ totalCost: 90, seats: 2 })).toBe(60);
  });
});

describe('seatsLeft', () => {
  it('subtracts riders from seats offered', () => {
    expect(seatsLeft(trip({ seats: 3, riders: ['a@u.northwestern.edu'] }))).toBe(2);
  });
});

describe('touches', () => {
  it('matches either end, ignoring case and punctuation', () => {
    expect(touches(trip({ to: 'Madison, WI' }), 'madison wi')).toBe(true);
    expect(touches(trip({ from: 'Madison, WI', to: 'Evanston' }), 'Madison')).toBe(true);
    expect(touches(trip({}), 'Detroit')).toBe(false);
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

describe('roleIn', () => {
  it('tells drivers, riders and others apart', () => {
    const t = trip({ riders: ['mei@u.northwestern.edu'] });
    expect(roleIn(t, 'jordan@u.northwestern.edu')).toBe('driver');
    expect(roleIn(t, 'mei@u.northwestern.edu')).toBe('rider');
    expect(roleIn(t, 'sam@u.northwestern.edu')).toBeNull();
  });
});

describe('daysUntil', () => {
  it('counts calendar days across a month end', () => {
    expect(daysUntil('2026-12-01', '2026-11-30')).toBe(1);
    expect(daysUntil('2026-12-18', '2026-12-18')).toBe(0);
  });
});

describe('tripUpdate', () => {
  const mei = 'mei@u.northwestern.edu';
  it('warns riders when the driver cancels', () => {
    expect(tripUpdate(trip({ riders: [mei], cancelled: true }), mei, '2026-12-01').tone).toBe('danger');
  });
  it('reminds riders the day before', () => {
    expect(tripUpdate(trip({ riders: [mei] }), mei, '2026-12-17').text).toMatch(/^Leaves tomorrow/);
  });
  it('shows drivers how full the car is', () => {
    expect(tripUpdate(trip({ riders: [mei] }), 'jordan@u.northwestern.edu', '2026-12-01').text).toBe('1 of 2 seats filled');
  });
});
