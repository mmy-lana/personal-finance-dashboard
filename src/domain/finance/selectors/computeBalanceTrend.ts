import type { BalancePoint } from '../types/balance.types';
import type { MonthlySummary } from '../types/summary.types';

/**
 * Rolls monthly net cash flow into a cumulative balance series,
 * starting from `startingBalance` before the first month.
 */
export function computeBalanceTrend(
  summaries: readonly MonthlySummary[],
  startingBalance: number,
): BalancePoint[] {
  let running = startingBalance;

  return summaries.map((summary) => {
    running += summary.net;
    return {
      month: summary.month,
      label: summary.label,
      balance: running,
      income: summary.income,
      expense: summary.expense,
    };
  });
}
