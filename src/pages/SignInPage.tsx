import { useEffect } from 'react';
import { Wordmark } from '../components/Layout';
import { Button, ErrorNote } from '../components/ui';
import { useAuth } from '../hooks/auth';
import { trackSignInPage } from '../services/analytics';

const steps = [
  ['Only Northwestern students', 'Everyone signs in with a Northwestern Google account and shows their year and major.'],
  ['Find a ride home, or offer one', 'Drivers going home anyway post their empty seats. Riders join in one tap.'],
  ['A fair, fixed price', 'Gas is split across the car. Your price is set when you join and never goes up.'],
];

export const SignInPage = ({ error }: { error: string | null }) => {
  const { signIn } = useAuth();
  useEffect(trackSignInPage, []);

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-8 px-6 py-12">
      <Wordmark />
      <div className="flex flex-col gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">Share the drive home for break.</h1>
        <p className="text-ink-2">
          Carpools with other Northwestern students for Thanksgiving, winter and spring break. Split the gas with people
          you can trust.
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
