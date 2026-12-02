import { useState } from 'react';
import { Button, Card, Empty, ErrorNote, Field, Loading, PageTitle, Pill, TextArea } from '../components/ui';
import { useUser } from '../hooks/auth';
import { useEvents } from '../hooks/live';
import { deleteEvent, postEvent } from '../services/data';
import { dollars, localDay, showDay } from '../utilities/format';

const blank = { title: '', date: '', place: '', cost: '', note: '' };

const AddEvent = ({ onDone }: { onDone: () => void }) => {
  const user = useUser();
  const [form, setForm] = useState(blank);
  const [error, setError] = useState(false);
  const set = (key: keyof typeof blank) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await postEvent({
        title: form.title.trim(),
        date: form.date,
        place: form.place.trim(),
        cost: Math.max(0, Math.round(Number(form.cost) || 0)),
        note: form.note.trim(),
        byEmail: user.email,
      });
      onDone();
    } catch (err) {
      console.error(err);
      setError(true);
    }
  };

  return (
    <Card>
      <form onSubmit={submit} aria-label="Add something to do" className="grid gap-4 sm:grid-cols-2">
        <Field label="What" required maxLength={100} placeholder="Movie night in Norris" value={form.title} onChange={set('title')} />
        <Field label="Where" maxLength={100} value={form.place} onChange={set('place')} />
        <Field label="Day" type="date" required min={localDay()} value={form.date} onChange={set('date')} />
        <Field label="Cost ($)" type="number" min={0} step={1} placeholder="0" value={form.cost} onChange={set('cost')} hint="Leave empty if it’s free." />
        <div className="sm:col-span-2">
          <TextArea label="Details" maxLength={500} value={form.note} onChange={set('note')} />
        </div>
        {error && <p role="alert" className="text-sm text-danger sm:col-span-2">Couldn’t add it. Try again.</p>}
        <div className="flex justify-end gap-2 sm:col-span-2">
          <Button onClick={onDone}>Cancel</Button>
          <Button type="submit" variant="primary">
            Add
          </Button>
        </div>
      </form>
    </Card>
  );
};

export const StayPage = () => {
  const user = useUser();
  const events = useEvents();
  const [adding, setAdding] = useState(false);

  return (
    <>
      <PageTitle title="Staying on campus">
        {!adding && (
          <Button variant="primary" onClick={() => setAdding(true)}>
            Add something to do
          </Button>
        )}
      </PageTitle>
      <p className="-mt-2 text-ink-2">Free and cheap things to do around Evanston over break, posted by students.</p>
      {adding && <AddEvent onDone={() => setAdding(false)} />}
      {events.status === 'loading' && <Loading />}
      {events.status === 'error' && <ErrorNote />}
      {events.status === 'ready' &&
        (events.data.length ? (
          <ul className="flex flex-col gap-3">
            {events.data.map((ev) => (
              <li key={ev.id} aria-label={ev.title} className="flex flex-col gap-1 rounded-xl border border-line bg-surface p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-medium">{ev.title}</p>
                    <p className="text-sm text-ink-2">
                      {showDay(ev.date)}
                      {ev.place && ` · ${ev.place}`}
                    </p>
                  </div>
                  <Pill tone={ev.cost ? 'plain' : 'good'}>{ev.cost ? dollars(ev.cost) : 'Free'}</Pill>
                </div>
                {ev.note && <p className="text-sm">{ev.note}</p>}
                {(ev.byEmail === user.email || user.role === 'admin') && (
                  <Button small variant="ghost" className="self-end" onClick={() => deleteEvent(ev.id).catch(console.error)}>
                    Remove
                  </Button>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <Empty>Nothing posted yet. Know about something fun over break? Add it.</Empty>
        ))}
    </>
  );
};
