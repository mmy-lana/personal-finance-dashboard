import type { KpiSummary } from '../types/kpi.types';
import type { MonthlySummary } from '../types/summary.types';

/** Signed growth ratio (current - previous) / previous; 0 when not computable. */
function growthDelta(current: number, previous: number): number {
  if (previous === 0) return 0;
  return (current - previous) / previous;
}

/**
 * Totals across the supplied window plus month-over-month deltas of the
 * window's `currentMonth` vs the entry immediately before it. Deltas are 0
 * when `currentMonth` is absent or is the first month of the window.
 */
export function computeKpis(
  summaries: readonly MonthlySummary[],
  currentMonth: string,
): KpiSummary {
  const totalIncome = summaries.reduce((sum, s) => sum + s.income, 0);
  const totalExpense = summaries.reduce((sum, s) => sum + s.expense, 0);
  const netSavings = totalIncome - totalExpense;
  // Signed rate — overspending periods must surface as negative, not be clamped.
  const savingsRate = totalIncome === 0 ? 0 : netSavings / totalIncome;

  const currentIndex = summaries.findIndex((s) => s.month === currentMonth);
  const previous = currentIndex > 0 ? summaries[currentIndex - 1] : undefined;
  const current = currentIndex >= 0 ? summaries[currentIndex] : undefined;

  const incomeDelta =
    current && previous ? growthDelta(current.income, previous.income) : 0;
  const expenseDelta =
    current && previous ? growthDelta(current.expense, previous.expense) : 0;
  const savingsRateDelta =
    current && previous ? current.savingsRate - previous.savingsRate : 0;

  return {
    totalIncome,
    totalExpense,
    netSavings,
    savingsRate,
    incomeDelta,
    expenseDelta,
    savingsRateDelta,
  };
}
