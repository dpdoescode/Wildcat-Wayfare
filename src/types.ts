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

/** What other students see about you on a ride. One per person, keyed by email. */
export interface Profile {
  email: string;
  name: string;
  year: Year;
  major: string;
  about: string;
}

export type FeedbackKind = 'bug' | 'feature' | 'observation';
