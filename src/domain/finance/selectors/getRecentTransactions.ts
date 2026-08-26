import type { Transaction } from '../types/transaction.types';

/**
 * Most recent transactions first (date desc, id desc as a stable tiebreak),
 * capped at `limit` rows.
 */
export function getRecentTransactions(
  txns: readonly Transaction[],
  limit: number,
): Transaction[] {
  return [...txns]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
    .slice(0, limit);
}
