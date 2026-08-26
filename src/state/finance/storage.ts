import type { Budget, Transaction } from '@/domain/finance/types';
import { CURRENCIES, DEFAULT_CURRENCY } from '@/domain/finance/constants/currencies';
import type { CurrencyCode } from '@/domain/finance/constants/currencies';

import type { FinanceState } from './FinanceContext.types';

/**
 * Versioned localStorage key — bump the suffix on any schema change so stale
 * payloads are ignored instead of mis-parsed.
 */
const STORAGE_KEY = 'finflow.finance.v1';

/** Shape persisted to localStorage (never `hydrated`). */
interface StoredFinanceState {
  transactions: Transaction[];
  startingBalance: number;
  currency: CurrencyCode;
  budgets: Budget[];
}

function isTransaction(value: unknown): value is Transaction {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Partial<Transaction>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(candidate.date) &&
    typeof candidate.description === 'string' &&
    typeof candidate.category === 'string' &&
    (candidate.type === 'income' || candidate.type === 'expense') &&
    typeof candidate.amount === 'number' &&
    Number.isFinite(candidate.amount) &&
    typeof candidate.account === 'string' &&
    (candidate.status === 'completed' ||
      candidate.status === 'pending' ||
      candidate.status === 'failed')
  );
}

function isCurrencyCode(value: unknown): value is CurrencyCode {
  return typeof value === 'string' && value in CURRENCIES;
}

function isBudget(value: unknown): value is Budget {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Partial<Budget>;
  return (
    typeof candidate.category === 'string' &&
    candidate.category.length > 0 &&
    typeof candidate.monthlyLimit === 'number' &&
    Number.isFinite(candidate.monthlyLimit) &&
    candidate.monthlyLimit >= 0
  );
}

function parseStoredState(raw: string): StoredFinanceState | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof parsed !== 'object' || parsed === null) return null;

  const candidate = parsed as Partial<StoredFinanceState>;
  if (!Array.isArray(candidate.transactions)) return null;
  const transactions = candidate.transactions.filter(isTransaction);
  const budgets = Array.isArray(candidate.budgets)
    ? candidate.budgets.filter(isBudget)
    : [];

  return {
    transactions,
    startingBalance:
      typeof candidate.startingBalance === 'number' && Number.isFinite(candidate.startingBalance)
        ? candidate.startingBalance
        : 0,
    currency: isCurrencyCode(candidate.currency) ? candidate.currency : DEFAULT_CURRENCY,
    budgets,
  };
}

/** SSR-safe load; returns null when unavailable, missing or corrupt. */
export function loadFinanceState(): StoredFinanceState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return parseStoredState(raw);
  } catch {
    // Storage can throw in private-mode browsers; treat as "no stored data".
    return null;
  }
}

/** Best-effort save; silently skips on SSR or quota/private-mode failures. */
export function saveFinanceState(state: FinanceState): void {
  if (typeof window === 'undefined') return;
  const stored: StoredFinanceState = {
    transactions: state.transactions,
    startingBalance: state.startingBalance,
    currency: state.currency,
    budgets: state.budgets,
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  } catch {
    // Persistence is best-effort; the in-memory store remains authoritative.
  }
}
