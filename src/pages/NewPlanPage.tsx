import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Button, Card, Field, PageTitle, SelectField, TextArea } from '../components/ui';
import { useUser } from '../hooks/auth';
import { useProfiles } from '../hooks/live';
import { postPlan } from '../services/data';
import { PLAN_KINDS, type PlanKind } from '../types';
import { localDay } from '../utilities/format';

const KIND_OPTIONS = Object.entries(PLAN_KINDS).map(([value, label]) => ({ value, label }));
const SPOT_OPTIONS = [
  { value: '0', label: 'No limit' },
  ...[1, 2, 3, 4, 5, 6, 8, 10, 15, 20].map((n) => ({ value: String(n), label: `${n} ${n === 1 ? 'person' : 'people'}` })),
];

export const NewPlanPage = () => {
  const user = useUser();
  const name = useProfiles().get(user.email)?.name ?? user.displayName;
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', kind: 'campus' as PlanKind, place: '', date: '', time: '', spots: '0', cost: '', note: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(false);
    try {
      await postPlan({
        title: form.title.trim(),
        kind: form.kind,
        place: form.place.trim(),
        date: form.date,
        time: form.time,
        spots: Number(form.spots),
        cost: Math.round(Number(form.cost) || 0),
        note: form.note.trim(),
        hostEmail: user.email,
        hostName: name,
      });
      navigate('/', { state: { posted: form.title.trim() } });
    } catch (err) {
      console.error(err);
      setError(true);
      setSaving(false);
    }
  };

  return (
    <>
      <PageTitle title="Start a plan" />
      <p className="-mt-2 text-ink-2">
        Anything you’d like company for over break. Going somewhere far and need a ride?{' '}
        <Link to="/rides" className="font-medium text-accent underline">
          Look at rides
        </Link>
        .
      </p>
      <Card>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="What" required maxLength={100} placeholder="Deep dish and the Bean" value={form.title} onChange={set('title')} />
          </div>
          <SelectField label="Kind" value={form.kind} onChange={set('kind')} options={KIND_OPTIONS} />
          <Field label="Where" maxLength={100} placeholder="Lou Malnati’s, River North" value={form.place} onChange={set('place')} />
          <Field label="Day" type="date" required min={localDay()} value={form.date} onChange={set('date')} />
          <Field label="Time" type="time" value={form.time} onChange={set('time')} hint="Optional" />
          <SelectField label="How many can join" value={form.spots} onChange={set('spots')} options={SPOT_OPTIONS} />
          <Field
            label="Rough cost each ($)"
            type="number"
            min={0}
            max={2000}
            step={1}
            inputMode="numeric"
            placeholder="0"
            value={form.cost}
            onChange={set('cost')}
            hint="Leave empty if it’s free."
          />
          <div className="sm:col-span-2">
            <TextArea
              label="Details"
              maxLength={500}
              placeholder="Meeting point, how you’re getting there, what to bring…"
              value={form.note}
              onChange={set('note')}
            />
          </div>
          {error && (
            <p role="alert" className="text-sm text-danger sm:col-span-2">
              Couldn’t post the plan. Check the fields and try again.
            </p>
          )}
          <div className="flex justify-end gap-2 sm:col-span-2">
            <Button onClick={() => navigate('/')}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={saving}>
              Post plan
            </Button>
          </div>
        </form>
      </Card>
    </>
  );
};
