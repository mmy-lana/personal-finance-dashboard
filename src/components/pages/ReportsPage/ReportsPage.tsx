'use client';

import dayjs, { type Dayjs } from 'dayjs';
import { useMemo, useState } from 'react';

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
    return {
      summaries,
      expenseBreakdown: computeCategoryBreakdown(scoped, 'expense'),
      balanceTrend: computeBalanceTrend(summaries, startingBalance),
    };
  }, [transactions, activeRange, startingBalance]);

  const headerActions = useMemo(() => <DateRangeFilter value={range} onChange={setRange} />, [range]);
  useHeaderActions(headerActions);

  return (
    <ReportsSummary
      summaries={view.summaries}
      expenseBreakdown={view.expenseBreakdown}
      balanceTrend={view.balanceTrend}
    />
  );
}
