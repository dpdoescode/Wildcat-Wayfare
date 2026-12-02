// Sample data for local development and the Playwright tests. Never sent to the real project.

const firestore = 'http://127.0.0.1:28080';
const database = 'projects/demo-wayfare/databases/(default)';

export const people = {
  mei: { email: 'mei@u.northwestern.edu', name: 'Mei Chen' },
  jordan: { email: 'jordan@u.northwestern.edu', name: 'Jordan Ruiz' },
  sam: { email: 'sam@u.northwestern.edu', name: 'Sam Patel' },
  team: { email: 'team@u.northwestern.edu', name: 'Team Member' },
};

/** A local calendar day `n` days from today, "YYYY-MM-DD". */
export const daysFromNow = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const toValue = (value) => {
  if (value instanceof Date) return { timestampValue: value.toISOString() };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(toValue) } };
  if (typeof value === 'boolean') return { booleanValue: value };
  if (typeof value === 'number') return { integerValue: String(value) };
  return { stringValue: value };
};

export async function writeDoc(path, data) {
  const fields = Object.fromEntries(Object.entries(data).map(([k, v]) => [k, toValue(v)]));
  const res = await fetch(`${firestore}/v1/${database}/documents/${path}`, {
    method: 'PATCH',
    headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields }),
  });
  if (!res.ok) throw new Error(`Seeding ${path} failed: ${res.status} ${await res.text()}`);
}

export async function resetDatabase() {
  const res = await fetch(`${firestore}/emulator/v1/${database}/documents`, { method: 'DELETE' });
  if (!res.ok) throw new Error(`Reset failed: ${res.status}`);
}

export async function seedSampleData() {
  await resetDatabase();
  const now = new Date();
  await Promise.all([
    writeDoc(`roles/${people.team.email}`, { role: 'admin' }),
    writeDoc('trips/dallas', {
      from: 'Evanston', to: 'Dallas, TX', date: daysFromNow(16), time: '08:00', seats: 2, riders: [],
      totalCost: 180, driverEmail: people.jordan.email, driverName: people.jordan.name,
      note: 'Leaving from the Norris loop. Room for one suitcase each.', createdAt: now,
    }),
    writeDoc('trips/minneapolis', {
      from: 'Evanston', to: 'Minneapolis, MN', date: daysFromNow(17), time: '10:30', seats: 3, riders: [people.sam.email],
      totalCost: 120, driverEmail: 'alex@u.northwestern.edu',
      driverName: 'Alex Kim', note: '', createdAt: now,
    }),
    writeDoc('events/movie', {
      title: 'Movie night', date: daysFromNow(18), place: 'Norris University Center', cost: 0,
      note: 'Free popcorn.', byEmail: people.sam.email, createdAt: now,
    }),
    writeDoc('events/skating', {
      title: 'Ice skating', date: daysFromNow(19), place: 'Robert Crown Center', cost: 8, note: '', byEmail: people.sam.email, createdAt: now,
    }),
  ]);
}
