import { useEffect } from 'react';
import { Wordmark } from '../components/Layout';
import { Button, ErrorNote } from '../components/ui';
import { useAuth } from '../hooks/auth';
import { trackSignInPage } from '../services/analytics';

const steps = [
  ['Find a ride home', 'Drivers post trips with open seats and the gas cost split per rider.'],
  ['Compare every way there', 'See shared rides next to the flight, train or bus fares you looked up.'],
  ['Stay on budget', 'Track what the trip costs, or find cheap things to do if you stay on campus.'],
];

export const SignInPage = ({ error }: { error: string | null }) => {
  const { signIn } = useAuth();
  useEffect(trackSignInPage, []);

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-8 px-6 py-12">
      <Wordmark />
      <div className="flex flex-col gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">Get home for break without overpaying.</h1>
        <p className="text-ink-2">
          Share drives with other Northwestern students, compare what each way home really costs, and keep the trip on
          budget.
        </p>
      </div>
      <ol className="flex flex-col gap-3">
        {steps.map(([title, body], i) => (
          <li key={title} className="flex gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent">
              {i + 1}
            </span>
            <div>
              <p className="font-medium">{title}</p>
              <p className="text-sm text-ink-2">{body}</p>
            </div>
          </li>
        ))}
      </ol>
      {error && <ErrorNote>{error}</ErrorNote>}
      <div className="flex flex-col gap-2">
        <Button variant="primary" onClick={signIn}>
          Sign in with Northwestern Google
        </Button>
        <p className="text-center text-xs text-ink-3">
          A student project for CS 392. Not an official Northwestern service. Only Northwestern accounts can sign in.
        </p>
      </div>
    </main>
  );
};

export const SetupPage = () => (
  <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-4 px-6">
    <Wordmark />
    <h1 className="text-2xl font-semibold">Firebase isn’t set up yet</h1>
    <p className="text-ink-2">
      Paste your Firebase web config into <code>src/services/firebase.ts</code>, or run <code>npm run dev:local</code> to
      try the app against local emulators with sample data.
    </p>
  </main>
);
