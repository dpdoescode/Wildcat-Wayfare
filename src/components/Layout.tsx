import { useState, type PropsWithChildren } from 'react';
import { NavLink, useLocation } from 'react-router';
import { useAuth, useUser } from '../hooks/auth';
import { sendFeedback } from '../services/analytics';
import type { FeedbackKind } from '../types';
import { Button, Dialog, Notice, SelectField, TextArea } from './ui';

export const Wordmark = () => (
  <span className="flex items-center gap-2 font-semibold tracking-tight text-accent">
    <img src="/favicon.svg" alt="" className="size-6" />
    Wildcat Wayfare
  </span>
);

const KINDS: { value: FeedbackKind; label: string }[] = [
  { value: 'bug', label: 'Something’s broken' },
  { value: 'feature', label: 'I wish it could…' },
  { value: 'observation', label: 'Other thoughts' },
];

const FeedbackButton = () => {
  const user = useUser();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<FeedbackKind>('bug');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const close = () => {
    setOpen(false);
    if (status === 'sent') {
      setMessage('');
      setStatus('idle');
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    try {
      await sendFeedback(kind, message.trim(), pathname, user.email);
      setStatus('sent');
    } catch (error) {
      console.error(error);
      setStatus('error');
    }
  };

  return (
    <>
      <Button small variant="ghost" onClick={() => setOpen(true)}>
        Feedback
      </Button>
      <Dialog open={open} title="Send feedback" onClose={close}>
        {status === 'sent' ? (
          <>
            <Notice>Thanks! The team reads every message.</Notice>
            <Button variant="primary" className="self-end" onClick={close}>
              Done
            </Button>
          </>
        ) : (
          <form onSubmit={submit} className="flex flex-col gap-4">
            <SelectField label="Type" value={kind} onChange={(e) => setKind(e.target.value as FeedbackKind)} options={KINDS} />
            <TextArea label="Message" required maxLength={2000} value={message} onChange={(e) => setMessage(e.target.value)} />
            {status === 'error' && <p className="text-sm text-danger">Couldn’t send. Try again.</p>}
            <div className="flex justify-end gap-2">
              <Button onClick={close}>Cancel</Button>
              <Button type="submit" variant="primary" disabled={status === 'sending' || !message.trim()}>
                Send
              </Button>
            </div>
          </form>
        )}
      </Dialog>
    </>
  );
};

export const Layout = ({ children }: PropsWithChildren) => {
  const user = useUser();
  const { signOut } = useAuth();
  const tabs = [
    { to: '/', label: 'Plans' },
    { to: '/people', label: 'People' },
    { to: '/rides', label: 'Rides' },
    { to: '/profile', label: 'Profile' },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-4xl items-center gap-4 px-4">
          <NavLink to="/">
            <Wordmark />
          </NavLink>
          <div className="ml-auto flex items-center gap-1">
            <FeedbackButton />
            <Button small variant="ghost" onClick={signOut} title={user.email}>
              Sign out
            </Button>
          </div>
        </div>
        <nav aria-label="Main" className="mx-auto flex max-w-4xl gap-1 overflow-x-auto px-3">
          {tabs.map((t) => (
            <NavLink
              key={t.to}
              to={t.to}
              end={t.to === '/'}
              className={({ isActive }) =>
                `whitespace-nowrap border-b-2 px-3 pb-2 pt-1 text-sm font-medium ${
                  isActive ? 'border-accent text-accent' : 'border-transparent text-ink-2 hover:text-ink'
                }`
              }
            >
              {t.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 px-4 py-6">{children}</main>
    </div>
  );
};
