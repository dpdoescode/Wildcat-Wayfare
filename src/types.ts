export type Role = 'user' | 'admin';

export interface AppUser {
  uid: string;
  email: string;
  displayName: string;
  role: Role;
}

/** A drive a student is offering. Dates are local calendar days, "YYYY-MM-DD". */
export interface Trip {
  id: string;
  from: string;
  to: string;
  date: string;
  time: string;
  /** Seats offered to riders, not counting the driver. */
  seats: number;
  /** Emails of riders who took a seat. */
  riders: string[];
  /** What the whole drive costs (gas, tolls), in whole dollars. */
  totalCost: number;
  driverEmail: string;
  driverName: string;
  /** Make, model and colour, so riders can spot the car. Optional. */
  car?: string;
  note: string;
  /** Set by the driver instead of deleting, so riders see the trip was called off. Missing on older trips. */
  cancelled?: boolean;
}

export const YEARS = ['First-year', 'Sophomore', 'Junior', 'Senior', 'Grad student'] as const;
export type Year = (typeof YEARS)[number];

export const BREAK_STATUSES = {
  staying: 'Staying on campus',
  home: 'Going home',
  traveling: 'Traveling',
} as const;
export type BreakStatus = keyof typeof BREAK_STATUSES;

export const INTERESTS = ['Movies', 'Food', 'Sports', 'Outdoors', 'Games', 'Music', 'Museums', 'Exploring Chicago', 'Road trips'] as const;

/** What other students see about you. One per person, keyed by email. */
export interface Profile {
  email: string;
  name: string;
  year: Year;
  major: string;
  about: string;
  /** Where you'll be over break. Missing on profiles saved before it existed. */
  breakStatus?: BreakStatus;
  /** The city, when going home or traveling. */
  breakPlace?: string;
  interests?: string[];
  /** Whether you appear on the People page. Missing means no. */
  listed?: boolean;
}

export const PLAN_KINDS = {
  campus: 'On campus',
  chicago: 'In Chicago',
  trip: 'Trip away',
} as const;
export type PlanKind = keyof typeof PLAN_KINDS;

/** Something a student is doing over break that others can join. */
export interface Plan {
  id: string;
  title: string;
  kind: PlanKind;
  place: string;
  date: string;
  time: string;
  /** How many people can join besides the host; 0 means no limit. */
  spots: number;
  /** Rough cost for each person, in whole dollars; 0 is free. */
  cost: number;
  note: string;
  hostEmail: string;
  hostName: string;
  /** Emails of people who joined. */
  going: string[];
  cancelled?: boolean;
  /** Set when the host changes the plan after posting it. Missing if it was never edited. */
  editedAt?: unknown;
}

export type FeedbackKind = 'bug' | 'feature' | 'observation';
