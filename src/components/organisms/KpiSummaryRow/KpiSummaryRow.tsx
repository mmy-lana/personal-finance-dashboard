'use client';

import { KpiCard } from '@/components/molecules/KpiCard';
import type { KpiSummary } from '@/domain/finance/types';

export interface KpiSummaryRowProps {
  kpis: KpiSummary;
  /** Names the two months the month-over-month deltas compare, e.g. `Sep vs Aug`. */
  deltaNote?: string;
}

/**
 * The four headline figures, printed as one statement band: income, expense, net
 * and savings rate share a single surface divided by hairlines, at one figure
 * size, so they can be compared by eye rather than by reading four labels.
 */
export function KpiSummaryRow({ kpis, deltaNote }: KpiSummaryRowProps) {
  return (
    <div className="ff-band">
      <KpiCard
        title="Income"
        value={kpis.totalIncome}
        decimals={0}
        delta={kpis.incomeDelta}
        upIsGood
        deltaNote={deltaNote}
      />
      <KpiCard
        title="Expense"
        value={kpis.totalExpense}
        decimals={0}
        delta={kpis.expenseDelta}
        upIsGood={false}
        deltaNote={deltaNote}
      />
      <KpiCard
        title="Net"
        value={kpis.netSavings}
        decimals={0}
        footer={`${kpis.savingsRate >= 0 ? 'Kept' : 'Drew down'} this period`}
      />
      <KpiCard
        title="Savings rate"
        value={kpis.savingsRate}
        format="percent"
        delta={kpis.savingsRateDelta}
        upIsGood
        deltaUnit="points"
        deltaNote={deltaNote}
        measure={Math.max(0, Math.min(1, kpis.savingsRate))}
        measureLabel="Share of income kept"
      />
    </div>
  );
}
