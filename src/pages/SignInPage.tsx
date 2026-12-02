import { useEffect } from 'react';
import { Wordmark } from '../components/Layout';
import { Button, ErrorNote } from '../components/ui';
import { useAuth } from '../hooks/auth';
import { trackSignInPage } from '../services/analytics';

const steps = [
  ['See who’s around', 'Staying on campus, or home in the same city? Find other students who’ll be there too.'],
  ['Join a plan, or start one', 'Movie nights, a day in Chicago, a weekend road trip. Say you’re in with one tap.'],
  ['Share the ride', 'Heading the same way? Split the gas with students going there too.'],
];

export const SignInPage = ({ error }: { error: string | null }) => {
  const { signIn } = useAuth();
  useEffect(trackSignInPage, []);

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-8 px-6 py-12">
      <Wordmark />
      <div className="flex flex-col gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">Don’t spend break on your own.</h1>
        <p className="text-ink-2">
          Find other Northwestern students to spend Thanksgiving, winter or spring break with, on campus, in Chicago, or
          on the road. Everyone here is a verified Northwestern student.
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
