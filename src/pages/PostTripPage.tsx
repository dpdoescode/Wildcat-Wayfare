import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button, Card, Field, PageTitle, SelectField, TextArea } from '../components/ui';
import { useUser } from '../hooks/auth';
import { postTrip } from '../services/data';
import { dollars, localDay } from '../utilities/format';
import { sharePerRider } from '../utilities/trips';

const SEAT_OPTIONS = [1, 2, 3, 4, 5, 6, 7].map((n) => ({ value: String(n), label: `${n} seat${n > 1 ? 's' : ''}` }));

export const PostTripPage = () => {
  const user = useUser();
  const navigate = useNavigate();
  const [form, setForm] = useState({ from: 'Evanston', to: '', date: '', time: '', seats: '2', totalCost: '', note: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });
  const seats = Number(form.seats);
  const totalCost = Math.round(Number(form.totalCost) || 0);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await postTrip({
        from: form.from.trim(),
        to: form.to.trim(),
        date: form.date,
        time: form.time,
        seats,
        totalCost,
        note: form.note.trim(),
        driverEmail: user.email,
        driverName: user.displayName,
      });
      navigate('/', { state: { posted: form.to.trim() } });
    } catch (err) {
      console.error(err);
      setError('Couldn’t post the trip. Check the fields and try again.');
      setSaving(false);
    }
  };

  return (
    <>
      <PageTitle title="Post a trip" />
      <Card>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <Field label="From" required maxLength={80} value={form.from} onChange={set('from')} />
          <Field label="To" required maxLength={80} placeholder="Dallas, TX" value={form.to} onChange={set('to')} />
          <Field label="Date" type="date" required min={localDay()} value={form.date} onChange={set('date')} />
          <Field label="Leaving at" type="time" value={form.time} onChange={set('time')} hint="Optional" />
          <SelectField label="Open seats" value={form.seats} onChange={set('seats')} options={SEAT_OPTIONS} />
          <Field
            label="Total cost of the drive ($)"
            type="number"
            required
            min={0}
            max={5000}
            step={1}
            inputMode="numeric"
            value={form.totalCost}
            onChange={set('totalCost')}
            hint="Gas and tolls for the whole car, one way."
          />
          <div className="sm:col-span-2">
            <TextArea
              label="Notes for riders"
              maxLength={500}
              placeholder="Pickup spot, luggage room, stops…"
              value={form.note}
              onChange={set('note')}
            />
          </div>
          <p className="rounded-lg bg-accent-soft px-4 py-3 text-accent sm:col-span-2" aria-live="polite">
            Each person pays <strong>{dollars(sharePerRider({ totalCost, seats }))}</strong> when all {seats} seat
            {seats > 1 ? 's are' : ' is'} filled (split between you and your riders).
          </p>
          {error && (
            <p role="alert" className="text-sm text-danger sm:col-span-2">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2 sm:col-span-2">
            <Button onClick={() => navigate('/')}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={saving}>
              Post trip
            </Button>
          </div>
        </form>
      </Card>
    </>
  );
};
