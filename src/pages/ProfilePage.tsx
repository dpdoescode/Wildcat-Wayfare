import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button, Card, Field, PageTitle, SelectField, TextArea } from '../components/ui';
import { useUser } from '../hooks/auth';
import { useProfiles } from '../hooks/live';
import { saveProfile } from '../services/data';
import { YEARS, type Year } from '../types';

const YEAR_OPTIONS = YEARS.map((y) => ({ value: y, label: y }));

/** Editing your profile. With `firstTime`, it is the screen new students fill in before seeing any rides. */
export const ProfileForm = ({ firstTime = false, onSaved }: { firstTime?: boolean; onSaved?: () => void }) => {
  const user = useUser();
  const mine = useProfiles().get(user.email);
  const [form, setForm] = useState({
    name: mine?.name ?? user.displayName,
    year: mine?.year ?? ('' as Year | ''),
    major: mine?.major ?? '',
    about: mine?.about ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.year) return;
    setSaving(true);
    setError(false);
    try {
      await saveProfile({ email: user.email, name: form.name.trim(), year: form.year, major: form.major.trim(), about: form.about.trim() });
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
        <div className="sm:col-span-2">
          <TextArea
            label="A line about you (optional)"
            maxLength={200}
            placeholder="Heading home to Madison most breaks. Quiet passenger, good with directions."
            value={form.about}
            onChange={set('about')}
          />
        </div>
        <p className="text-sm text-ink-2 sm:col-span-2">
          Only signed-in Northwestern students can see this, and only on rides. Your email is shown to people in the same car
          so you can plan the pickup.
        </p>
        {error && (
          <p role="alert" className="text-sm text-danger sm:col-span-2">
            Couldn’t save. Try again.
          </p>
        )}
        <div className="flex justify-end sm:col-span-2">
          <Button type="submit" variant="primary" disabled={saving || !form.year}>
            {firstTime ? 'Continue to rides' : 'Save profile'}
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
      <h1 className="text-2xl font-semibold tracking-tight">Tell other riders who you are</h1>
      <p className="text-ink-2">
        Drivers and riders see this before sharing a car with you. It’s how everyone knows they’re riding with a fellow
        Northwestern student.
      </p>
    </div>
    <ProfileForm firstTime />
  </main>
);
