import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Button, Card, Field, PageTitle, SelectField, TextArea } from '../components/ui';
import { useUser } from '../hooks/auth';
import { useProfiles } from '../hooks/live';
import { postTrip } from '../services/data';
import { dollars, localDay } from '../utilities/format';
import { driverGetsBack, sharePerRider } from '../utilities/trips';

/** A "YYYY-MM-DD" day from the link, if it's real and not in the past. */
const validDay = (day: string | null) => (day && /^\d{4}-\d{2}-\d{2}$/.test(day) && day >= localDay() ? day : '');

const SEAT_OPTIONS = [1, 2, 3, 4, 5, 6, 7].map((n) => ({ value: String(n), label: `${n} seat${n > 1 ? 's' : ''}` }));

export const PostTripPage = () => {
  const user = useUser();
  const name = useProfiles().get(user.email)?.name ?? user.displayName;
  const navigate = useNavigate();
  // A trip plan with no rides links here as /rides/new?to=Madison, WI&date=2026-12-20.
  const [params] = useSearchParams();
  const [form, setForm] = useState({
    from: 'Evanston', to: params.get('to') ?? '', date: validDay(params.get('date')), time: '', seats: '2', totalCost: '', car: '', note: '',
    roundTrip: false, backDate: '', backTime: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });
  const seats = Number(form.seats);
  const totalCost = Math.round(Number(form.totalCost) || 0);
  const share = sharePerRider({ totalCost, seats });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await postTrip(
        {
          from: form.from.trim(),
          to: form.to.trim(),
          date: form.date,
          time: form.time,
          seats,
          totalCost,
          car: form.car.trim(),
          note: form.note.trim(),
          driverEmail: user.email,
          driverName: name,
        },
        form.roundTrip ? { date: form.backDate, time: form.backTime } : undefined,
      );
      navigate('/rides', { state: { posted: `${form.from.trim()} → ${form.to.trim()}${form.roundTrip ? ' and back' : ''}` } });
    } catch (err) {
      console.error(err);
      setError('Couldn’t post the ride. Check the fields and try again.');
      setSaving(false);
    }
  };

  return (
    <>
      <PageTitle title="Offer a ride" />
      <p className="-mt-2 text-ink-2">Driving home anyway? Fill your empty seats with Northwestern students and split the gas.</p>
      <Card>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <Field label="From" required maxLength={80} value={form.from} onChange={set('from')} />
          <Field label="To" required maxLength={80} placeholder="Madison, WI" value={form.to} onChange={set('to')} />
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
            <Field
              label="Your car"
              maxLength={60}
              placeholder="Gray Honda Civic"
              value={form.car}
              onChange={set('car')}
              hint="Optional. Helps riders spot you at pickup."
            />
          </div>
          <div className="sm:col-span-2">
            <TextArea
              label="Notes for riders"
              maxLength={500}
              placeholder="Pickup spot, luggage room, stops…"
              value={form.note}
              onChange={set('note')}
            />
          </div>

          <label className="flex items-center gap-2 text-sm font-medium sm:col-span-2">
            <input
              type="checkbox"
              checked={form.roundTrip}
              onChange={(e) => setForm({ ...form, roundTrip: e.target.checked })}
              className="size-4 accent-accent"
            />
            I’m also driving back to {form.from.trim() || 'campus'}
          </label>
          {form.roundTrip && (
            <>
              <Field
                label="Return date"
                type="date"
                required
                min={form.date || localDay()}
                value={form.backDate}
                onChange={set('backDate')}
              />
              <Field label="Leaving at" type="time" value={form.backTime} onChange={set('backTime')} hint="Optional" />
              <p className="text-xs text-ink-2 sm:col-span-2">
                The return drive is posted as its own ride, with the same seats and price.
              </p>
            </>
          )}

          <div className="rounded-lg bg-accent-soft px-4 py-3 text-accent sm:col-span-2" aria-live="polite">
            <p>
              Each rider pays <strong>{dollars(share)}</strong>
              {form.roundTrip ? ' each way' : ''}. That price is fixed: it won’t go up if seats stay empty.
            </p>
            <p className="text-sm">
              Fill all {seats} seat{seats > 1 ? 's' : ''} and you get back <strong>{dollars(driverGetsBack({ totalCost, seats }))}</strong>{' '}
              of your {dollars(totalCost)}.
            </p>
          </div>
          {error && (
            <p role="alert" className="text-sm text-danger sm:col-span-2">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2 sm:col-span-2">
            <Button onClick={() => navigate('/rides')}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {form.roundTrip ? 'Post both rides' : 'Post ride'}
            </Button>
          </div>
        </form>
      </Card>
    </>
  );
};
