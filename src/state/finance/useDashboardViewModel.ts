'use client';

import { useMemo } from 'react';

import type { DashboardViewModel } from './viewModels';
import { useFinance } from './FinanceContext';
import {
  computeBalanceTrend,
  computeCategoryBreakdown,
  computeKpis,
  computeMonthlySummaries,
  filterTransactionsByPeriod,
  getRecentTransactions,
} from '@/domain/finance/selectors';
import type { PeriodPreset } from '@/types/common.types';

/** Cap for the dashboard's summary table. */
const RECENT_LIMIT = 10;

/**
 * Derives every dashboard section from the live finance store.
 * Recomputes only when transactions, starting balance or period change.
 */
export function useDashboardViewModel(period: PeriodPreset): DashboardViewModel {
  const { transactions, startingBalance } = useFinance();

  return useMemo<DashboardViewModel>(() => {
    const scoped = filterTransactionsByPeriod(transactions, period);
    const summaries = computeMonthlySummaries(scoped);
    const scopedMonths = new Set(summaries.map((s) => s.month));
    const currentMonth = summaries.at(-1)?.month ?? '';
    // Balance is cumulative over the full history: derive the trend from every
    // month and keep only the scoped ones, so a scoped period shows the true
    // running balance instead of restarting at the global starting balance.
    const balanceTrend = computeBalanceTrend(
      computeMonthlySummaries(transactions),
      startingBalance,
    ).filter((point) => scopedMonths.has(point.month));

    return {
      summaries,
      expenseBreakdown: computeCategoryBreakdown(scoped, 'expense'),
      balanceTrend,
      kpis: computeKpis(summaries, currentMonth),
      recent: getRecentTransactions(scoped, RECENT_LIMIT),
    };
  }, [transactions, startingBalance, period]);
}
