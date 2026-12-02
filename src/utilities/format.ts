const NORTHWESTERN_EMAIL = /^[^@\s]+@(u\.)?northwestern\.edu$/i;

// Must stay in sync with isNorthwestern() in firestore.rules.
export const isNorthwesternEmail = (email: string | null | undefined): boolean => !!email && NORTHWESTERN_EMAIL.test(email);

export const dollars = (n: number): string => `$${Math.round(n).toLocaleString('en-US')}`;

/** Today as a local calendar day, "YYYY-MM-DD". */
export const localDay = (d = new Date()): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** "2026-12-18" → "Fri, Dec 18". */
export const showDay = (day: string): string => {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};

/** "15:30" → "3:30 PM"; empty stays empty. */
export const showTime = (time: string): string => {
  if (!time) return '';
  const [h, m] = time.split(':').map(Number);
  return new Date(2000, 0, 1, h, m).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
};

export const netId = (email: string): string => email.split('@')[0];
