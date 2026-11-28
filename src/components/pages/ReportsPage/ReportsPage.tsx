'use client';

import dayjs, { type Dayjs } from 'dayjs';
import { useMemo, useState } from 'react';

import { PageHeader } from '@/components/atoms/PageHeader';
import { DateRangeFilter } from '@/components/molecules/DateRangeFilter';
import { ReportsSummary } from '@/components/organisms/ReportsSummary';
import {
  computeBalanceTrend,
  computeCategoryBreakdown,
  computeMonthlySummaries,
  filterTransactionsByDateRange,
} from '@/domain/finance/selectors';
import { useFinance } from '@/state/finance/FinanceContext';
import { useHeaderActions } from '@/state/ui/HeaderActionsContext';

/** Number of trailing months in the default report window. */
const DEFAULT_RANGE_MONTHS = 12;

/**
 * `/reports` — income vs expense over a date range. Defaults to the dataset's
 * last twelve months; the header range picker (presets + custom) reflows the
 * charts and summary table via pure selectors.
 */
export function ReportsPage() {
  const { transactions, startingBalance } = useFinance();

  const defaultRange = useMemo<[Dayjs, Dayjs]>(() => {
    const latestMonth = transactions.reduce(
      (latest, txn) => (txn.date.slice(0, 7) > latest ? txn.date.slice(0, 7) : latest),
      '',
    );
    if (!latestMonth) return [dayjs().subtract(DEFAULT_RANGE_MONTHS - 1, 'month'), dayjs()];
    const latest = dayjs(`${latestMonth}-01`);
    return [latest.subtract(DEFAULT_RANGE_MONTHS - 1, 'month'), latest.endOf('month')];
  }, [transactions]);

  // null → the default window is active; picking/clearing swaps to explicit.
  const [range, setRange] = useState<[Dayjs, Dayjs] | null>(null);
  const activeRange = range ?? defaultRange;

  const view = useMemo(() => {
    const scoped = filterTransactionsByDateRange(transactions, activeRange);
    const summaries = computeMonthlySummaries(scoped);
    const scopedMonths = new Set(summaries.map((s) => s.month));
    // Balance is cumulative over the full history: derive the trend from every
    // month and keep only the scoped ones, so a scoped range shows the true
    // running balance instead of restarting at the global starting balance.
    const balanceTrend = computeBalanceTrend(
      computeMonthlySummaries(transactions),
      startingBalance,
    ).filter((point) => scopedMonths.has(point.month));
    return {
      summaries,
      expenseBreakdown: computeCategoryBreakdown(scoped, 'expense'),
      balanceTrend,
    };
  }, [transactions, activeRange, startingBalance]);

  const headerActions = useMemo(() => <DateRangeFilter value={range} onChange={setRange} />, [range]);
  useHeaderActions(headerActions);

  const meta = `${activeRange[0].format('D MMM YYYY')} – ${activeRange[1].format('D MMM YYYY')} · ${view.summaries.length} months in view`;

  return (
    <div className="ff-stack">
      <PageHeader eyebrow="Analysis" title="Reports" meta={meta} />
      <ReportsSummary
        summaries={view.summaries}
        expenseBreakdown={view.expenseBreakdown}
        balanceTrend={view.balanceTrend}
      />
    </div>
  );
}
