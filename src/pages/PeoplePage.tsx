import { useState } from 'react';
import { Link } from 'react-router';
import { Empty, Field, PageTitle } from '../components/ui';
import { VerifiedBadge } from '../components/VerifiedBadge';
import { useUser } from '../hooks/auth';
import { useProfiles } from '../hooks/live';
import { track } from '../services/analytics';
import type { Profile } from '../types';
import { breakLine, samePlace, sharedInterests } from '../utilities/plans';

type Filter = 'near' | 'staying' | 'all';

const matches = (p: Profile, q: string) => {
  const query = q.trim().toLowerCase();
  if (!query) return true;
  return [p.name, p.major, p.breakPlace ?? '', ...(p.interests ?? [])].some((s) => s.toLowerCase().includes(query));
};

const PersonCard = ({ person, me }: { person: Profile; me: Profile | undefined }) => {
  const shared = sharedInterests(me, person);
  return (
    <article aria-label={person.name} className="flex flex-col gap-2 rounded-xl border border-line bg-surface p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="flex flex-wrap items-center gap-x-2">
            <span className="font-semibold">{person.name}</span>
            <VerifiedBadge />
          </p>
          <p className="text-sm text-ink-2">
            {person.year} · {person.major}
          </p>
        </div>
        <a
          className="inline-flex h-8 items-center rounded-lg border border-line-strong px-3 text-sm font-medium hover:bg-hover"
          href={`mailto:${person.email}?subject=${encodeURIComponent('Hi from Wildcat Wayfare')}`}
          onClick={() => track({ name: 'say_hi' })}
        >
          Say hi
        </a>
      </div>
      <p className={`text-sm font-medium ${samePlace(me, person) ? 'text-good' : ''}`}>{breakLine(person)}</p>
      {person.about && <p className="text-sm italic text-ink-2">“{person.about}”</p>}
      {(person.interests ?? []).length > 0 && (
        <ul aria-label="Interests" className="flex flex-wrap gap-1.5">
          {person.interests!.map((i) => (
            <li
              key={i}
              className={`rounded-full px-2 py-0.5 text-xs ${shared.includes(i) ? 'bg-accent-soft font-medium text-accent' : 'bg-hover text-ink-2'}`}
            >
              {i}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
};

export const PeoplePage = () => {
  const user = useUser();
  const profiles = useProfiles();
  const me = profiles.get(user.email);
  const [filter, setFilter] = useState<Filter>('near');
  const [search, setSearch] = useState('');

  const listed = [...profiles.values()].filter((p) => p.email !== user.email && p.listed && p.breakStatus);
  const shown = listed
    .filter((p) => (filter === 'near' ? samePlace(me, p) : filter === 'staying' ? p.breakStatus === 'staying' : true))
    .filter((p) => matches(p, search))
    .sort((a, b) => sharedInterests(me, b).length - sharedInterests(me, a).length || a.name.localeCompare(b.name));

  const staying = me?.breakStatus === 'staying';
  const filters: { value: Filter; label: string }[] = [
    { value: 'near', label: staying ? 'Also on campus' : `Also in ${me?.breakPlace || 'your city'}` },
    // When you're on campus yourself, "Also on campus" already shows these people.
    ...(staying ? [] : [{ value: 'staying' as const, label: 'Staying on campus' }]),
    { value: 'all', label: 'Everyone' },
  ];

  return (
    <>
      <PageTitle title="Who’s around" />
      <p className="-mt-2 text-ink-2">
        Northwestern students who’ve shared where they’ll be over break. People who share your interests come first.
      </p>
      <div className="flex flex-wrap items-end gap-4">
        <div role="group" aria-label="Show" className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={filter === f.value}
              onClick={() => setFilter(f.value)}
              className={`rounded-full border px-3 py-1 text-sm ${
                filter === f.value ? 'border-accent bg-accent-soft text-accent' : 'border-line-strong text-ink-2 hover:bg-hover'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <Field
          label="Search"
          type="search"
          placeholder="Name, major, city or interest"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="min-w-56 flex-1"
        />
      </div>
      {shown.length ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {shown.map((p) => (
            <PersonCard key={p.email} person={p} me={me} />
          ))}
        </div>
      ) : (
        <Empty>
          Nobody here yet. Try “Everyone”, or{' '}
          <Link to="/plans/new" className="font-medium text-accent underline">
            start a plan
          </Link>{' '}
          so people can find you.
        </Empty>
      )}
      {!me?.listed && (
        <p className="text-sm text-ink-2">
          You’re hidden from this page.{' '}
          <Link to="/profile" className="font-medium text-accent underline">
            Change that in your profile
          </Link>
          .
        </p>
      )}
    </>
  );
};
