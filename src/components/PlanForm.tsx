import { useState } from 'react';
import type { PlanEdit } from '../services/data';
import { PLAN_KINDS, type PlanKind } from '../types';
import { localDay } from '../utilities/format';
import { spotOptions } from '../utilities/plans';
import { Button, Card, Field, SelectField, TextArea } from './ui';

const KIND_OPTIONS = Object.entries(PLAN_KINDS).map(([value, label]) => ({ value, label }));
type Props = {
  /** The plan being edited; a blank form when missing. */
  initial?: PlanEdit;
  /** How many people already joined. Spots can't go below this. */
  going?: number;
  submitLabel: string;
  errorText: string;
  onSubmit: (plan: PlanEdit) => Promise<void>;
  onCancel: () => void;
};

/** The fields of a plan, shared by "Start a plan" and "Edit plan". */
export const PlanForm = ({ initial, going = 0, submitLabel, errorText, onSubmit, onCancel }: Props) => {
  const [form, setForm] = useState({
    title: initial?.title ?? '',
    kind: initial?.kind ?? ('campus' as PlanKind),
    place: initial?.place ?? '',
    date: initial?.date ?? '',
    time: initial?.time ?? '',
    spots: String(initial?.spots ?? 0),
    cost: initial?.cost ? String(initial.cost) : '',
    note: initial?.note ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });
  const trip = form.kind === 'trip';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(false);
    try {
      await onSubmit({
        title: form.title.trim(),
        kind: form.kind,
        place: form.place.trim(),
        date: form.date,
        time: form.time,
        spots: Number(form.spots),
        cost: Math.round(Number(form.cost) || 0),
        note: form.note.trim(),
      });
    } catch (err) {
      console.error(err);
      setError(true);
      setSaving(false);
    }
  };

  return (
    <Card>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field label="What" required maxLength={100} placeholder="Deep dish and the Bean" value={form.title} onChange={set('title')} />
        </div>
        <SelectField label="Kind" value={form.kind} onChange={set('kind')} options={KIND_OPTIONS} />
        <Field
          label="Where"
          required={trip}
          maxLength={100}
          placeholder={trip ? 'Madison, WI' : 'Lou Malnati’s, River North'}
          value={form.place}
          onChange={set('place')}
          hint={trip ? 'The town you’re going to, so people can find rides there.' : undefined}
        />
        <Field label="Day" type="date" required min={localDay()} value={form.date} onChange={set('date')} />
        <Field label="Time" type="time" value={form.time} onChange={set('time')} hint="Optional" />
        <SelectField label="How many can join" value={form.spots} onChange={set('spots')} options={spotOptions(going, initial?.spots)} />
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
            {errorText}
          </p>
        )}
        <div className="flex justify-end gap-2 sm:col-span-2">
          <Button onClick={onCancel}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={saving}>
            {submitLabel}
          </Button>
        </div>
      </form>
    </Card>
  );
};
