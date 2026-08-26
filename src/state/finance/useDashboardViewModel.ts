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
    const currentMonth = summaries.at(-1)?.month ?? '';

    return {
      summaries,
      expenseBreakdown: computeCategoryBreakdown(scoped, 'expense'),
      balanceTrend: computeBalanceTrend(summaries, startingBalance),
      kpis: computeKpis(summaries, currentMonth),
      recent: getRecentTransactions(scoped, RECENT_LIMIT),
    };
  }, [transactions, startingBalance, period]);
}
