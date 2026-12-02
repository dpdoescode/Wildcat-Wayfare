import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button, Card, Field, PageTitle, SelectField, TextArea } from '../components/ui';
import { useUser } from '../hooks/auth';
import { useProfiles } from '../hooks/live';
import { saveProfile } from '../services/data';
import { BREAK_STATUSES, INTERESTS, YEARS, type BreakStatus, type Year } from '../types';

const YEAR_OPTIONS = YEARS.map((y) => ({ value: y, label: y }));
const STATUS_OPTIONS = Object.entries(BREAK_STATUSES).map(([value, label]) => ({ value, label }));

/** Editing your profile. With `firstTime`, it is the screen new students fill in before seeing anything else. */
export const ProfileForm = ({ firstTime = false, onSaved }: { firstTime?: boolean; onSaved?: () => void }) => {
  const user = useUser();
  const mine = useProfiles().get(user.email);
  const [form, setForm] = useState({
    name: mine?.name ?? user.displayName,
    year: mine?.year ?? ('' as Year | ''),
    major: mine?.major ?? '',
    about: mine?.about ?? '',
    breakStatus: mine?.breakStatus ?? ('' as BreakStatus | ''),
    breakPlace: mine?.breakPlace ?? '',
    interests: mine?.interests ?? [],
    listed: mine?.listed ?? true,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const set = (key: 'name' | 'year' | 'major' | 'about' | 'breakStatus' | 'breakPlace') => (e: { target: { value: string } }) =>
    setForm({ ...form, [key]: e.target.value });
  const toggleInterest = (interest: string) =>
    setForm({
      ...form,
      interests: form.interests.includes(interest) ? form.interests.filter((i) => i !== interest) : [...form.interests, interest],
    });
  const away = form.breakStatus === 'home' || form.breakStatus === 'traveling';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.year || !form.breakStatus) return;
    setSaving(true);
    setError(false);
    try {
      await saveProfile({
        email: user.email,
        name: form.name.trim(),
        year: form.year,
        major: form.major.trim(),
        about: form.about.trim(),
        breakStatus: form.breakStatus,
        breakPlace: away ? form.breakPlace.trim() : '',
        interests: form.interests,
        listed: form.listed,
      });
      onSaved?.();
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" required maxLength={100} value={form.name} onChange={set('name')} />
        <SelectField
          label="Year"
          required
          value={form.year}
          onChange={set('year')}
          options={[{ value: '', label: 'Choose…' }, ...YEAR_OPTIONS]}
        />
        <div className="sm:col-span-2">
          <Field label="Major" required maxLength={60} placeholder="Economics" value={form.major} onChange={set('major')} />
        </div>

        <SelectField
          label="Over break I’m…"
          required
          value={form.breakStatus}
          onChange={set('breakStatus')}
          options={[{ value: '', label: 'Choose…' }, ...STATUS_OPTIONS]}
        />
        {away ? (
          <Field
            label={form.breakStatus === 'home' ? 'Home city' : 'Going to'}
            maxLength={80}
            placeholder="Madison, WI"
            value={form.breakPlace}
            onChange={set('breakPlace')}
            hint="So you can find people in the same place."
          />
        ) : (
          <div />
        )}

        <fieldset className="flex flex-col gap-2 sm:col-span-2">
          <legend className="mb-1 text-sm font-medium">Into (pick any)</legend>
          <div className="flex flex-wrap gap-2">
            {INTERESTS.map((interest) => {
              const on = form.interests.includes(interest);
              return (
                <button
                  key={interest}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleInterest(interest)}
                  className={`rounded-full border px-3 py-1 text-sm ${
                    on ? 'border-accent bg-accent-soft text-accent' : 'border-line-strong text-ink-2 hover:bg-hover'
                  }`}
                >
                  {interest}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="sm:col-span-2">
          <TextArea
            label="A line about you (optional)"
            maxLength={200}
            placeholder="Around for winter break and want to explore Chicago. Always down for food."
            value={form.about}
            onChange={set('about')}
          />
        </div>
        <label className="flex items-start gap-2 text-sm sm:col-span-2">
          <input
            type="checkbox"
            checked={form.listed}
            onChange={(e) => setForm({ ...form, listed: e.target.checked })}
            className="mt-1 size-4 accent-accent"
          />
          <span>
            Show me on the People page, so others around over break can say hi.
            <span className="block text-ink-2">
              Only signed-in Northwestern students can see it. Your email is shared when someone says hi, or with people
              in the same plan or ride.
            </span>
          </span>
        </label>
        {error && (
          <p role="alert" className="text-sm text-danger sm:col-span-2">
            Couldn’t save. Try again.
          </p>
        )}
        <div className="flex justify-end sm:col-span-2">
          <Button type="submit" variant="primary" disabled={saving || !form.year || !form.breakStatus}>
            {firstTime ? 'Find people' : 'Save profile'}
          </Button>
        </div>
      </form>
    </Card>
  );
};

export const ProfilePage = () => {
  const navigate = useNavigate();
  return (
    <>
      <PageTitle title="Your profile" />
      <ProfileForm onSaved={() => navigate('/')} />
    </>
  );
};

export const ProfileSetupPage = () => (
  <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-5 px-4 py-12">
    <div className="flex flex-col gap-2">
      <h1 className="text-2xl font-semibold tracking-tight">What does your break look like?</h1>
      <p className="text-ink-2">
        Tell other Northwestern students who you are and where you’ll be, so you can find people to spend it with.
      </p>
    </div>
    <ProfileForm firstTime />
  </main>
);
