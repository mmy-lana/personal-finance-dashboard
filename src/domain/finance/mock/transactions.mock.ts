import type { Transaction } from '../types/transaction.types';
import type { TxnCategory } from '../types/transaction.types';

/**
 * Deterministic mock dataset: 12 contiguous months (Sep 2025 → Aug 2026),
 * 127 transactions. No randomness — SSR and client render identical data,
 * so selectors are stable across hydration.
 */

interface MonthSpec {
  /** 'YYYY-MM'. */
  month: string;
  salary: number;
  dividend: number;
  rent: number;
  electricity: number;
  groceries: readonly [number, number];
  dining: number;
  transport: number;
  freelance?: number;
  refund?: number;
  health?: number;
  shopping?: number;
  entertainment?: number;
  travel?: number;
  education?: number;
  other?: number;
}

/** Day-of-month conventions keep dates believable and deterministic. */
const DAY = {
  rent: 1,
  electricity: 7,
  transport: 9,
  groceriesA: 5,
  groceriesB: 21,
  dividend: 15,
  dining: 17,
  entertainment: 19,
  freelance: 20,
  shopping: 22,
  travel: 23,
  salary: 25,
  health: 4,
  education: 12,
  refund: 26,
  other: 27,
} as const;

const DINING_PLACES = [
  'Olive & Vine Bistro',
  'Sushi Kaito',
  'La Piazza Trattoria',
  'Bao House',
  'The Burger Joint',
  'Curry Leaf Kitchen',
] as const;

const TRANSPORT_DESCS = [
  'MetroCard top-up',
  'Shell fuel station',
  'RideShare credit',
] as const;

const GROCERY_DESCS = [
  'Freshmart weekly shop',
  'Green Basket Market',
  'Corner Grocer Co-op',
] as const;

const SHOPPING_DESCS = [
  'Urban Threads apparel',
  'Nordic Home Store',
  'TechTide Electronics',
] as const;

const ENTERTAINMENT_DESCS = [
  'CinePlex movie night',
  'Vinyl & Verse records',
  'Riverside Arena concert',
] as const;

const TRAVEL_DESCS = [
  'SkyWings round-trip flight',
  'Hotel Aurora weekend stay',
  'RailEurope passes',
] as const;

const EDUCATION_DESCS = [
  'Coursera annual subscription',
  'Design workshop fee',
  'Kindle textbooks order',
] as const;

const HEALTH_DESCS = [
  'Wellness Pharmacy pickup',
  'BrightSmile dental cleaning',
] as const;

const OTHER_DESCS = [
  'Household supplies run',
  'Gift — Bloom & Co.',
  'Charity donation',
  'Pet supply restock',
] as const;

const REFUND_DESCS = [
  'TechTide Electronics return refund',
  'Airline credit refund',
] as const;

const MONTH_SPECS: readonly MonthSpec[] = [
  { month: '2025-09', salary: 6900, dividend: 214, rent: 2200, electricity: 84, groceries: [156, 147], dining: 82, transport: 92, freelance: 850, shopping: 118 },
  { month: '2025-10', salary: 6900, dividend: 228, rent: 2200, electricity: 78, groceries: [162, 141], dining: 64, transport: 88, education: 49, entertainment: 32, other: 44 },
  { month: '2025-11', salary: 6900, dividend: 205, rent: 2200, electricity: 72, groceries: [171, 158], dining: 95, transport: 104, freelance: 950, shopping: 246, travel: 1240 },
  { month: '2025-12', salary: 6900, dividend: 262, rent: 2200, electricity: 69, groceries: [188, 212], dining: 118, transport: 76, shopping: 289, entertainment: 78, other: 63 },
  { month: '2026-01', salary: 7200, dividend: 198, rent: 2200, electricity: 74, groceries: [149, 143], dining: 58, transport: 91, education: 129, refund: 89 },
  { month: '2026-02', salary: 7200, dividend: 223, rent: 2200, electricity: 71, groceries: [152, 161], dining: 73, transport: 68, freelance: 1100, shopping: 134, entertainment: 56 },
  { month: '2026-03', salary: 7200, dividend: 231, rent: 2200, electricity: 82, groceries: [158, 149], dining: 67, transport: 99, health: 36, refund: 132, other: 41 },
  { month: '2026-04', salary: 7200, dividend: 245, rent: 2200, electricity: 88, groceries: [164, 157], dining: 86, transport: 94, entertainment: 62 },
  { month: '2026-05', salary: 7200, dividend: 218, rent: 2200, electricity: 93, groceries: [159, 166], dining: 92, transport: 87, freelance: 875, travel: 1580 },
  { month: '2026-06', salary: 7200, dividend: 236, rent: 2200, electricity: 101, groceries: [148, 172], dining: 79, transport: 83, health: 42, education: 59, other: 36 },
  { month: '2026-07', salary: 7200, dividend: 249, rent: 2200, electricity: 126, groceries: [167, 181], dining: 103, transport: 108, travel: 940, entertainment: 66 },
  { month: '2026-08', salary: 7200, dividend: 257, rent: 2200, electricity: 133, groceries: [154, 168], dining: 71, transport: 90, shopping: 88 },
];

function pick<T>(items: readonly T[], index: number): T {
  return items[index % items.length] as T;
}

interface DraftTxn {
  day: number;
  description: string;
  category: TxnCategory;
  type: Transaction['type'];
  amount: number;
  account: string;
  status: Transaction['status'];
}

function draft(
  spec: MonthSpec,
  monthIndex: number,
): readonly DraftTxn[] {
  const drafts: DraftTxn[] = [];

  // Income
  drafts.push({ day: DAY.salary, description: 'Acme Corp payroll', category: 'Salary', type: 'income', amount: spec.salary, account: 'Checking', status: 'completed' });
  drafts.push({ day: DAY.dividend, description: 'Brokerage dividend payout', category: 'Investments', type: 'income', amount: spec.dividend, account: 'Savings', status: 'completed' });
  if (spec.freelance !== undefined) {
    drafts.push({ day: DAY.freelance, description: `Consulting invoice #${1041 + monthIndex}`, category: 'Freelance', type: 'income', amount: spec.freelance, account: 'Checking', status: 'completed' });
  }
  if (spec.refund !== undefined) {
    drafts.push({ day: DAY.refund, description: pick(REFUND_DESCS, monthIndex), category: 'Refunds', type: 'income', amount: spec.refund, account: 'Checking', status: 'completed' });
  }

  // Fixed expenses
  drafts.push({ day: DAY.rent, description: 'Apartment rent', category: 'Housing', type: 'expense', amount: spec.rent, account: 'Checking', status: 'completed' });
  drafts.push({ day: DAY.electricity, description: 'Metro Utilities — electric bill', category: 'Utilities', type: 'expense', amount: spec.electricity, account: 'Checking', status: 'completed' });
  drafts.push({ day: DAY.groceriesA, description: pick(GROCERY_DESCS, monthIndex), category: 'Food & Dining', type: 'expense', amount: spec.groceries[0], account: 'Credit Card', status: 'completed' });
  drafts.push({ day: DAY.groceriesB, description: pick(GROCERY_DESCS, monthIndex + 1), category: 'Food & Dining', type: 'expense', amount: spec.groceries[1], account: 'Credit Card', status: 'completed' });
  drafts.push({ day: DAY.transport, description: pick(TRANSPORT_DESCS, monthIndex), category: 'Transport', type: 'expense', amount: spec.transport, account: 'Credit Card', status: 'completed' });
  drafts.push({ day: DAY.dining, description: pick(DINING_PLACES, monthIndex), category: 'Food & Dining', type: 'expense', amount: spec.dining, account: 'Credit Card', status: 'completed' });

  // Occasional expenses
  if (spec.health !== undefined) {
    drafts.push({ day: DAY.health, description: pick(HEALTH_DESCS, monthIndex - 2), category: 'Health', type: 'expense', amount: spec.health, account: 'Checking', status: 'completed' });
  }
  if (spec.education !== undefined) {
    drafts.push({ day: DAY.education, description: pick(EDUCATION_DESCS, monthIndex - 1), category: 'Education', type: 'expense', amount: spec.education, account: 'Checking', status: 'completed' });
  }
  if (spec.shopping !== undefined) {
    drafts.push({ day: DAY.shopping, description: pick(SHOPPING_DESCS, monthIndex), category: 'Shopping', type: 'expense', amount: spec.shopping, account: 'Credit Card', status: 'completed' });
  }
  if (spec.entertainment !== undefined) {
    drafts.push({ day: DAY.entertainment, description: pick(ENTERTAINMENT_DESCS, monthIndex), category: 'Entertainment', type: 'expense', amount: spec.entertainment, account: 'Credit Card', status: 'completed' });
  }
  if (spec.travel !== undefined) {
    drafts.push({ day: DAY.travel, description: pick(TRAVEL_DESCS, monthIndex - 2), category: 'Travel', type: 'expense', amount: spec.travel, account: 'Credit Card', status: 'completed' });
  }
  if (spec.other !== undefined) {
    drafts.push({ day: DAY.other, description: pick(OTHER_DESCS, monthIndex), category: 'Other Expense', type: 'expense', amount: spec.other, account: 'Checking', status: 'completed' });
  }

  // Deliberate non-completed rows so the table shows real statuses:
  // June dinner declined (failed), August late-month charges still settling (pending).
  if (spec.month === '2026-06') {
    drafts.push({ day: 28, description: 'Harbor Steakhouse dinner', category: 'Food & Dining', type: 'expense', amount: 142, account: 'Credit Card', status: 'failed' });
  }
  if (spec.month === '2026-08') {
    drafts.push({ day: 24, description: 'Freshmart weekly shop', category: 'Food & Dining', type: 'expense', amount: 61, account: 'Credit Card', status: 'pending' });
    drafts.push({ day: 26, description: 'RideShare credit', category: 'Transport', type: 'expense', amount: 24, account: 'Credit Card', status: 'pending' });
  }

  return drafts.sort((a, b) => a.day - b.day);
}

function toTransaction(draftTxn: DraftTxn, spec: MonthSpec, seq: number): Transaction {
  return {
    id: `txn-${spec.month}-${String(seq).padStart(2, '0')}`,
    date: `${spec.month}-${String(draftTxn.day).padStart(2, '0')}`,
    description: draftTxn.description,
    category: draftTxn.category,
    type: draftTxn.type,
    amount: draftTxn.amount,
    account: draftTxn.account,
    status: draftTxn.status,
  };
}

function buildTransactions(specs: readonly MonthSpec[]): Transaction[] {
  return specs.flatMap((spec, monthIndex) =>
    draft(spec, monthIndex).map((draftTxn, seq) => toTransaction(draftTxn, spec, seq + 1)),
  );
}

export const MOCK_TRANSACTIONS: readonly Transaction[] = buildTransactions(MONTH_SPECS);

/** Balance before the first mocked month — seed for the balance trend chart. */
export const STARTING_BALANCE = 8200;
