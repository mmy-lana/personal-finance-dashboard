import { getCategoryColor } from '../constants/palette';
import type { CategoryBreakdown } from '../types/breakdown.types';
import type { Transaction, TxnType } from '../types/transaction.types';

/**
 * Sums cleared transactions of one type per category, descending by amount.
 * `share` is each category's fraction of the type's total (0 when empty).
 */
export function computeCategoryBreakdown(
  txns: readonly Transaction[],
  type: TxnType,
): CategoryBreakdown {
  const byCategory = new Map<string, number>();
  let total = 0;

  for (const txn of txns) {
    if (txn.status === 'failed' || txn.type !== type) continue;
    const next = (byCategory.get(txn.category) ?? 0) + txn.amount;
    byCategory.set(txn.category, next);
    total += txn.amount;
  }

  if (total === 0) return [];

  return [...byCategory.entries()]
    .map(([category, amount]) => ({
      category,
      amount,
      share: amount / total,
      type,
      color: getCategoryColor(category),
    }))
    .sort((a, b) => b.amount - a.amount);
}
