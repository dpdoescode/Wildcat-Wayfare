import { useState } from 'react';
import { Link } from 'react-router';
import { Button, Card, ErrorNote, Field, Loading, Meter, PageTitle } from '../components/ui';
import { useUser } from '../hooks/auth';
import { useBudget, useTrips } from '../hooks/live';
import { saveBudget } from '../services/data';
import type { Budget, Trip } from '../types';
import { dollars, showDay } from '../utilities/format';
import { roleIn, sharePerRider } from '../utilities/trips';

const BudgetView = ({ initial, myTrips }: { initial: Budget; myTrips: Trip[] }) => {
  const user = useUser();
  const [budget, setBudget] = useState(initial);
  const [limitText, setLimitText] = useState(initial.limit ? String(initial.limit) : '');
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState('');
  const [saveError, setSaveError] = useState(false);

  const persist = (next: Budget) => {
    setBudget(next);
    saveBudget(user.uid, next).then(
      () => setSaveError(false),
      (e) => {
        console.error(e);
        setSaveError(true);
      },
    );
  };

  const rideTotal = myTrips.reduce((sum, t) => sum + sharePerRider(t), 0);
  const expenseTotal = budget.expenses.reduce((sum, e) => sum + e.amount, 0);
  const planned = rideTotal + expenseTotal;
  const left = budget.limit - planned;
  const over = budget.limit > 0 && left < 0;

  const addExpense = (e: React.FormEvent) => {
    e.preventDefault();
    persist({
      ...budget,
      expenses: [...budget.expenses, { id: crypto.randomUUID(), label: label.trim(), amount: Math.round(Number(amount)) }],
    });
    setLabel('');
    setAmount('');
  };

  return (
    <>
      <Card className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end gap-4">
          <Field
            label="My break budget ($)"
            type="number"
            min={0}
            step={1}
            inputMode="numeric"
            value={limitText}
            onChange={(e) => setLimitText(e.target.value)}
            onBlur={() => persist({ ...budget, limit: Math.max(0, Math.round(Number(limitText) || 0)) })}
            className="w-48"
          />
          <dl className="ml-auto grid grid-cols-2 gap-x-6 text-right">
            <dt className="text-sm text-ink-2">Planned</dt>
            <dt className="text-sm text-ink-2">{over ? 'Over by' : 'Left'}</dt>
            <dd className="text-2xl font-semibold">{dollars(planned)}</dd>
            <dd className={`text-2xl font-semibold ${over ? 'text-danger' : 'text-good'}`}>
              {budget.limit ? dollars(Math.abs(left)) : '—'}
            </dd>
          </dl>
        </div>
        {budget.limit > 0 && (
          <Meter label="Budget used" percent={(planned / budget.limit) * 100} tone={over ? 'danger' : 'good'} />
        )}
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold">My rides</h2>
        {myTrips.length ? (
          <ul className="divide-y divide-line">
            {myTrips.map((t) => (
              <li key={t.id} className="flex justify-between gap-4 py-2">
                <span>
                  {t.from} → {t.to} <span className="text-sm text-ink-2">· {showDay(t.date)}</span>
                  {roleIn(t, user.email) === 'driver' && <span className="text-sm text-ink-2"> · you’re driving</span>}
                </span>
                <span className="font-medium">{dollars(sharePerRider(t))}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-ink-2">
            No rides yet. <Link to="/" className="font-medium text-accent underline">Find one</Link> and it’ll be added
            here automatically.
          </p>
        )}
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold">Other costs</h2>
        {budget.expenses.length > 0 && (
          <ul className="divide-y divide-line">
            {budget.expenses.map((x) => (
              <li key={x.id} className="flex items-center justify-between gap-4 py-2">
                <span>{x.label}</span>
                <span className="flex items-center gap-3">
                  <span className="font-medium">{dollars(x.amount)}</span>
                  <Button
                    small
                    variant="ghost"
                    aria-label={`Remove ${x.label}`}
                    onClick={() => persist({ ...budget, expenses: budget.expenses.filter((e) => e.id !== x.id) })}
                  >
                    Remove
                  </Button>
                </span>
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={addExpense} className="flex flex-wrap items-end gap-3">
          <Field
            label="What"
            required
            maxLength={80}
            placeholder="Snacks for the drive"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="min-w-48 flex-1"
          />
          <Field
            label="Cost ($)"
            type="number"
            required
            min={0}
            step={1}
            inputMode="numeric"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-32"
          />
          <Button type="submit">Add cost</Button>
        </form>
      </Card>
      {saveError && <ErrorNote>Couldn’t save your changes. Check your connection.</ErrorNote>}
    </>
  );
};

export const BudgetPage = () => {
  const user = useUser();
  const budget = useBudget(user.uid);
  const trips = useTrips();

  return (
    <>
      <PageTitle title="Trip budget" />
      {(budget.status === 'error' || trips.status === 'error') && <ErrorNote />}
      {(budget.status === 'loading' || trips.status === 'loading') && <Loading />}
      {budget.status === 'ready' && trips.status === 'ready' && (
        <BudgetView initial={budget.data} myTrips={trips.data.filter((t) => roleIn(t, user.email) !== null)} />
      )}
    </>
  );
};
