'use client';

import { useMemo, useState } from 'react';

import { PageHeader } from '@/components/atoms/PageHeader';
import { FilterSegmented } from '@/components/molecules/FilterSegmented';
import { BalanceTrendChart } from '@/components/organisms/BalanceTrendChart';
import { CategoryDonut } from '@/components/organisms/CategoryDonut';
import { IncomeExpenseChart } from '@/components/organisms/IncomeExpenseChart';
import { KpiSummaryRow } from '@/components/organisms/KpiSummaryRow';
import { TransactionsTable } from '@/components/organisms/TransactionsTable';
import { formatMonth } from '@/lib/format';
import { useFinance } from '@/state/finance/FinanceContext';
import { useDashboardViewModel } from '@/state/finance/useDashboardViewModel';
import { useHeaderActions } from '@/state/ui/HeaderActionsContext';
import type { PeriodPreset } from '@/types/common.types';

/** Human wording for each period preset, used in the page meta line. */
const PERIOD_META: Record<PeriodPreset, string> = {
  '1M': 'Trailing month',
  '6M': 'Trailing six months',
  '12M': 'Trailing twelve months',
};

/**
 * `/` — the statement overview. Owns the period filter, derives every section from
 * the live ledger, and publishes its period control beside the page title.
 */
export function DashboardPage() {
  const [period, setPeriod] = useState<PeriodPreset>('12M');
  const view = useDashboardViewModel(period);
  const { transactions } = useFinance();

  const headerActions = useMemo(
    () => <FilterSegmented value={period} onChange={setPeriod} />,
    [period],
  );
  useHeaderActions(headerActions);

  const meta = `${PERIOD_META[period]} · ${transactions.length} entries on the ledger`;

  // The KPI deltas compare the window's last two months; name them so the figure
  // above (a window total) is never mistaken for the month the delta describes.
  const [previousMonth, latestMonth] = view.summaries.slice(-2).map((s) => s.month);
  const deltaNote =
    latestMonth && previousMonth ? `${formatMonth(latestMonth)} vs ${formatMonth(previousMonth)}` : undefined;

  return (
    <div className="ff-stack">
      <PageHeader eyebrow="Overview" title="Statement" meta={meta} />

      <section aria-label="Key metrics">
        <KpiSummaryRow kpis={view.kpis} deltaNote={deltaNote} />
      </section>

      <div className="ff-grid ff-grid-2">
        <IncomeExpenseChart summaries={view.summaries} />
        <CategoryDonut breakdown={view.expenseBreakdown} />
      </div>

      <div className="ff-grid">
        <BalanceTrendChart points={view.balanceTrend} />
        <TransactionsTable transactions={view.recent} variant="summary" />
      </div>
    </div>
  );
}
