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
  lena: { email: 'lena@u.northwestern.edu', name: 'Lena Okafor' },
  marcus: { email: 'marcus@u.northwestern.edu', name: 'Marcus Lee' },
};

const profiles = {
  mei: { year: 'Sophomore', major: 'Computer Science', about: '', breakStatus: 'staying', interests: ['Movies', 'Food', 'Exploring Chicago'] },
  jordan: { year: 'Junior', major: 'Economics', about: 'Drive home to Madison every break. Happy to stop for coffee.', breakStatus: 'home', breakPlace: 'Madison, WI', interests: ['Sports', 'Food'] },
  sam: { year: 'First-year', major: 'Journalism', about: 'First winter here! Want to see the city.', breakStatus: 'staying', interests: ['Movies', 'Museums', 'Exploring Chicago'] },
  team: { year: 'Senior', major: 'Computer Science', about: '', breakStatus: 'staying', interests: [], listed: false },
  alex: { year: 'Senior', major: 'Mechanical Engineering', about: 'Detroit native. Quiet drives, good playlists.', breakStatus: 'home', breakPlace: 'Detroit, MI', interests: ['Music', 'Road trips'] },
  priya: { year: 'Junior', major: 'Biology', about: '', breakStatus: 'home', breakPlace: 'Minneapolis, MN', interests: ['Outdoors', 'Games'] },
  lena: { year: 'Grad student', major: 'Chemistry', about: 'In the lab most of break. Free evenings!', breakStatus: 'staying', interests: ['Games', 'Food', 'Music'] },
  marcus: { year: 'Sophomore', major: 'Theatre', about: '', breakStatus: 'traveling', breakPlace: 'Madison, WI', interests: ['Music', 'Outdoors'] },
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
  const plan = (host, p) => ({
    going: [], note: '', cancelled: false, createdAt: now, hostEmail: people[host].email, hostName: people[host].name, ...p,
  });
  const trip = (driver, t) => ({
    from: 'Evanston', time: '', riders: [], car: '', note: '', cancelled: false, createdAt: now,
    driverEmail: people[driver].email, driverName: people[driver].name, ...t,
  });
  await Promise.all([
    writeDoc(`roles/${people.team.email}`, { role: 'admin' }),
    ...Object.entries(profiles).map(([who, p]) =>
      writeDoc(`profiles/${people[who].email}`, { name: people[who].name, breakPlace: '', listed: true, ...p, updatedAt: now }),
    ),
    writeDoc('plans/movie', plan('sam', {
      title: 'Movie night', kind: 'campus', place: 'Norris University Center', date: daysFromNow(18), time: '19:00',
      spots: 0, cost: 0, note: 'Free popcorn. Bring a blanket.', going: [people.lena.email],
    })),
    writeDoc('plans/skating', plan('lena', {
      title: 'Ice skating', kind: 'campus', place: 'Robert Crown Center', date: daysFromNow(19), time: '15:00', spots: 6, cost: 8,
    })),
    writeDoc('plans/chicago', plan('sam', {
      title: 'Deep dish and the Art Institute', kind: 'chicago', place: 'The Loop', date: daysFromNow(20), time: '11:00',
      spots: 4, cost: 35, note: 'Purple Line from Davis at 10:15. Student ticket for the museum.',
    })),
    writeDoc('plans/devils-lake', plan('marcus', {
      title: 'Day hike at Devil’s Lake', kind: 'trip', place: 'Baraboo, WI', date: daysFromNow(21), time: '08:00',
      spots: 3, cost: 20, note: 'Driving up from Madison. Can pick people up there.',
    })),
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
