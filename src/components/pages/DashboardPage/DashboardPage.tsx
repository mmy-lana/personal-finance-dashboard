'use client';

import { Col, Flex, Row } from 'antd';
import { useMemo, useState } from 'react';

import {
  computeBalanceTrend,
  computeCategoryBreakdown,
  computeKpis,
  computeMonthlySummaries,
  filterTransactionsByPeriod,
  getRecentTransactions,
} from '@/domain/finance/selectors';
import { MOCK_TRANSACTIONS, STARTING_BALANCE } from '@/domain/finance/mock';
import { AppShell } from '@/components/organisms/AppShell';
import { BalanceTrendChart } from '@/components/organisms/BalanceTrendChart';
import { CategoryDonut } from '@/components/organisms/CategoryDonut';
import { IncomeExpenseChart } from '@/components/organisms/IncomeExpenseChart';
import { KpiSummaryRow } from '@/components/organisms/KpiSummaryRow';
import { RecentTransactionsTable } from '@/components/organisms/RecentTransactionsTable';
import { FilterSegmented } from '@/components/molecules/FilterSegmented';
import type { PeriodPreset } from '@/types/common.types';
import type { DashboardViewModel } from './DashboardPage.types';

const RECENT_LIMIT = 10;

function buildViewModel(period: PeriodPreset): DashboardViewModel {
  const scoped = filterTransactionsByPeriod(MOCK_TRANSACTIONS, period);
  const summaries = computeMonthlySummaries(scoped);
  const currentMonth = summaries.at(-1)?.month ?? '';

  return {
    summaries,
    expenseBreakdown: computeCategoryBreakdown(scoped, 'expense'),
    balanceTrend: computeBalanceTrend(summaries, STARTING_BALANCE),
    kpis: computeKpis(summaries, currentMonth),
    recent: getRecentTransactions(scoped, RECENT_LIMIT),
  };
}

/**
 * `/` — dashboard overview. Owns the period-filter state and derives all
 * sections from the finance selectors on every filter change.
 */
export function DashboardPage() {
  const [period, setPeriod] = useState<PeriodPreset>('12M');

  const view = useMemo(() => buildViewModel(period), [period]);

  return (
    <AppShell actionsSlot={<FilterSegmented value={period} onChange={setPeriod} />}>
      <Flex vertical gap={24}>
        <section aria-label="Key metrics">
          <KpiSummaryRow kpis={view.kpis} />
        </section>

        <Row gutter={[24, 24]}>
          <Col xs={24} lg={14}>
            <IncomeExpenseChart summaries={view.summaries} />
          </Col>
          <Col xs={24} lg={10}>
            <CategoryDonut breakdown={view.expenseBreakdown} />
          </Col>
          <Col span={24}>
            <BalanceTrendChart points={view.balanceTrend} />
          </Col>
          <Col span={24}>
            <RecentTransactionsTable transactions={view.recent} />
          </Col>
        </Row>
      </Flex>
    </AppShell>
  );
}
