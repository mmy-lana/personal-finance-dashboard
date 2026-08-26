import type { Budget } from '../types/budget.types';
import type { BudgetVsActual } from '../types/budget.types';
import type { Transaction } from '../types/transaction.types';
import { getCategoryColor } from '../constants/palette';

/**
 * Compares monthly budgets against cleared expenses for one month ('YYYY-MM').
 * Rows follow the budget list order's categories, sorted by usage pct desc;
 * pct is raw (can exceed 1) so overspend stays visible.
 */
export function computeBudgetVsActual(
  txns: readonly Transaction[],
  budgets: readonly Budget[],
  month: string,
): BudgetVsActual[] {
  const actualByCategory = new Map<string, number>();

  for (const txn of txns) {
    if (txn.status === 'failed' || txn.type !== 'expense') continue;
    if (txn.date.slice(0, 7) !== month) continue;
    const next = (actualByCategory.get(txn.category) ?? 0) + txn.amount;
    actualByCategory.set(txn.category, next);
  }

  return budgets
    .map((budget) => {
      const actual = actualByCategory.get(budget.category) ?? 0;
      return {
        category: budget.category,
        budgeted: budget.monthlyLimit,
        actual,
        remaining: budget.monthlyLimit - actual,
        pct: budget.monthlyLimit > 0 ? actual / budget.monthlyLimit : 0,
        color: getCategoryColor(budget.category),
      } satisfies BudgetVsActual;
    })
    .sort((a, b) => b.pct - a.pct);
}
