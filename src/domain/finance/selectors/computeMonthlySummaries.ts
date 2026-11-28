import { formatMonth } from '@/lib/format';

import type { MonthlySummary } from '../types/summary.types';
import type { Transaction } from '../types/transaction.types';

/** Failed transactions never cleared — they must not affect aggregates. */
function hasCleared(txn: Transaction): boolean {
  return txn.status !== 'failed';
}

/**
 * Aggregates transactions into ascending monthly summaries.
 * Pending transactions are included (they are committed spend/income);
 * failed ones are excluded. Savings rate is signed (net / income) so
 * deficit months surface as negative instead of being clamped to 0.
 */
export function computeMonthlySummaries(
  txns: readonly Transaction[],
): MonthlySummary[] {
  interface MonthAccumulator {
    income: number;
    expense: number;
  }

  const byMonth = new Map<string, MonthAccumulator>();

  for (const txn of txns) {
    if (!hasCleared(txn)) continue;
    const month = txn.date.slice(0, 7);
    const bucket = byMonth.get(month) ?? { income: 0, expense: 0 };
    if (txn.type === 'income') {
      bucket.income += txn.amount;
    } else {
      bucket.expense += txn.amount;
    }
    byMonth.set(month, bucket);
  }

  return [...byMonth.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, { income, expense }]) => {
      const net = income - expense;
      const savingsRate = income === 0 ? 0 : net / income;
      return {
        month,
        label: formatMonth(month),
        income,
        expense,
        net,
        savingsRate,
      };
    });
}
