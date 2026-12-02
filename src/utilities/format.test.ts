import { dollars, isNorthwesternEmail, localDay, showDay, showTime } from './format';

describe('isNorthwesternEmail', () => {
  it('accepts staff and student domains only', () => {
    expect(isNorthwesternEmail('mei@u.northwestern.edu')).toBe(true);
    expect(isNorthwesternEmail('prof@northwestern.edu')).toBe(true);
    expect(isNorthwesternEmail('mei@gmail.com')).toBe(false);
    expect(isNorthwesternEmail('mei@northwestern.edu.evil.com')).toBe(false);
  });
});

describe('formatting', () => {
  it('formats money, days and times', () => {
    expect(dollars(1234.4)).toBe('$1,234');
    expect(localDay(new Date(2026, 11, 2))).toBe('2026-12-02');
    expect(showDay('2026-12-18')).toBe('Fri, Dec 18');
    expect(showTime('15:30')).toBe('3:30 PM');
    expect(showTime('')).toBe('');
  });
});
