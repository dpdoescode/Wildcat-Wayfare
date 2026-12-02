// Sample data for local development and the Playwright tests. Never sent to the real project.

const firestore = 'http://127.0.0.1:28080';
const database = 'projects/demo-wayfare/databases/(default)';

export const people = {
  mei: { email: 'mei@u.northwestern.edu', name: 'Mei Chen' },
  jordan: { email: 'jordan@u.northwestern.edu', name: 'Jordan Ruiz' },
  sam: { email: 'sam@u.northwestern.edu', name: 'Sam Patel' },
  team: { email: 'team@u.northwestern.edu', name: 'Team Member' },
  alex: { email: 'alex@u.northwestern.edu', name: 'Alex Kim' },
  priya: { email: 'priya@u.northwestern.edu', name: 'Priya Shah' },
};

const profiles = {
  mei: { year: 'Sophomore', major: 'Computer Science', about: '' },
  jordan: { year: 'Junior', major: 'Economics', about: 'Drive home to Madison every break. Happy to stop for coffee.' },
  sam: { year: 'First-year', major: 'Journalism', about: '' },
  team: { year: 'Senior', major: 'Computer Science', about: '' },
  alex: { year: 'Senior', major: 'Mechanical Engineering', about: 'Detroit native. Quiet drives, good playlists.' },
  priya: { year: 'Junior', major: 'Biology', about: '' },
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
  const trip = (driver, t) => ({
    from: 'Evanston', time: '', riders: [], car: '', note: '', cancelled: false, createdAt: now,
    driverEmail: people[driver].email, driverName: people[driver].name, ...t,
  });
  await Promise.all([
    writeDoc(`roles/${people.team.email}`, { role: 'admin' }),
    ...Object.entries(profiles).map(([who, p]) => writeDoc(`profiles/${people[who].email}`, { name: people[who].name, ...p, updatedAt: now })),
    writeDoc('trips/madison', trip('jordan', {
      to: 'Madison, WI', date: daysFromNow(16), time: '14:00', seats: 2, totalCost: 45, car: 'Gray Honda Civic',
      note: 'Leaving from the Norris loop. Room for one suitcase each.',
    })),
    writeDoc('trips/madison-back', trip('jordan', {
      from: 'Madison, WI', to: 'Evanston', date: daysFromNow(26), time: '11:00', seats: 2, totalCost: 45, car: 'Gray Honda Civic',
    })),
    writeDoc('trips/detroit', trip('alex', {
      to: 'Detroit, MI', date: daysFromNow(17), time: '09:30', seats: 3, totalCost: 100, riders: [people.sam.email],
      car: 'Blue Subaru Outback', note: 'One stop for lunch around Kalamazoo.',
    })),
    writeDoc('trips/minneapolis', trip('priya', {
      to: 'Minneapolis, MN', date: daysFromNow(17), time: '08:00', seats: 3, totalCost: 120,
    })),
  ]);
}
