import { cleanSource } from './source';

describe('cleanSource', () => {
  it('lowercases known-safe refs and falls back to direct', () => {
    expect(cleanSource('GroupMe')).toBe('groupme');
    expect(cleanSource(null)).toBe('direct');
    expect(cleanSource('<script>')).toBe('direct');
  });
});
