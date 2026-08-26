'use client';

import { Col, Flex, Row } from 'antd';
import { useMemo, useState } from 'react';

import { BalanceTrendChart } from '@/components/organisms/BalanceTrendChart';
import { CategoryDonut } from '@/components/organisms/CategoryDonut';
import { IncomeExpenseChart } from '@/components/organisms/IncomeExpenseChart';
import { KpiSummaryRow } from '@/components/organisms/KpiSummaryRow';
import { TransactionsTable } from '@/components/organisms/TransactionsTable';
import { FilterSegmented } from '@/components/molecules/FilterSegmented';
import { useDashboardViewModel } from '@/state/finance/useDashboardViewModel';
import { useHeaderActions } from '@/state/ui/HeaderActionsContext';
import type { PeriodPreset } from '@/types/common.types';

/**
 * `/` — dashboard overview. Owns the period-filter state, derives every
 * section from the live finance store, and publishes its own header controls.
 */
export function DashboardPage() {
  const [period, setPeriod] = useState<PeriodPreset>('12M');
  const view = useDashboardViewModel(period);

  const headerActions = useMemo(
    () => <FilterSegmented value={period} onChange={setPeriod} />,
    [period],
  );
  useHeaderActions(headerActions);

  return (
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
          <TransactionsTable transactions={view.recent} variant="summary" />
        </Col>
      </Row>
    </Flex>
  );
}
