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
  note: string;
}

/** Something cheap to do for students who stay over break. */
export interface BreakEvent {
  id: string;
  title: string;
  date: string;
  place: string;
  cost: number;
  note: string;
  byEmail: string;
}

export type QuoteMode = 'flight' | 'train' | 'bus';

export interface Expense {
  id: string;
  label: string;
  amount: number;
}

export interface Budget {
  limit: number;
  destination: string;
  /** Fares the student looked up themselves, total door to door. */
  quotes: Partial<Record<QuoteMode, number>>;
  expenses: Expense[];
}

export const emptyBudget: Budget = { limit: 0, destination: '', quotes: {}, expenses: [] };

export type FeedbackKind = 'bug' | 'feature' | 'observation';
