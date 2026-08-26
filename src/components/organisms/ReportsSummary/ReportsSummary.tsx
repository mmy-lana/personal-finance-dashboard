'use client';

import { Card, Col, Empty, Flex, Row, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';

import { BalanceTrendChart } from '@/components/organisms/BalanceTrendChart';
import { CategoryDonut } from '@/components/organisms/CategoryDonut';
import { IncomeExpenseChart } from '@/components/organisms/IncomeExpenseChart';
import { CurrencyText } from '@/components/atoms/CurrencyText';
import type { BalancePoint } from '@/domain/finance/types';
import type { CategoryBreakdown } from '@/domain/finance/types';
import type { MonthlySummary } from '@/domain/finance/types';
import { formatPercent } from '@/lib/format/formatPercent';
import { formatMonthLong } from '@/lib/format/formatMonth';
import { BRAND } from '@/lib/theme/palette';

export interface ReportsSummaryProps {
  summaries: MonthlySummary[];
  expenseBreakdown: CategoryBreakdown;
  balanceTrend: BalancePoint[];
}

interface SummaryColumns {
  month: string;
  label: string;
  income: number;
  expense: number;
  net: number;
  savingsRate: number;
}

const COLUMNS: ColumnsType<SummaryColumns> = [
  {
    title: 'Month',
    dataIndex: 'label',
    key: 'label',
    width: 140,
    render: (_label, record) => (
      <span style={{ fontWeight: 500, color: BRAND.inkSoft }}>{formatMonthLong(record.month)}</span>
    ),
  },
  {
    title: 'Income',
    dataIndex: 'income',
    key: 'income',
    align: 'right',
    width: 115,
    render: (income: number) => <CurrencyText value={income} tone="positive" />,
  },
  {
    title: 'Expense',
    dataIndex: 'expense',
    key: 'expense',
    align: 'right',
    width: 115,
    render: (expense: number) => <CurrencyText value={expense} />,
  },
  {
    title: 'Net',
    dataIndex: 'net',
    key: 'net',
    align: 'right',
    width: 115,
    render: (net: number) => (
      <CurrencyText value={net} tone={net >= 0 ? 'positive' : 'negative'} />
    ),
  },
  {
    title: 'Savings Rate',
    dataIndex: 'savingsRate',
    key: 'savingsRate',
    align: 'right',
    width: 105,
    render: (rate: number) => (
      <span
        style={{
          fontSize: 13,
          fontWeight: 600,
          fontVariantNumeric: 'tabular-nums',
          color: BRAND.text,
        }}
      >
        {formatPercent(rate, 1)}
      </span>
    ),
  },
];

/**
 * Range-scoped report body: the three dashboard charts plus a per-month
 * summary table with a totals footer. Renders an Empty card for dead ranges.
 */
export function ReportsSummary({
  summaries,
  expenseBreakdown,
  balanceTrend,
}: ReportsSummaryProps) {
  if (summaries.length === 0) {
    return (
      <Card variant="outlined">
        <Empty description="No transactions in the selected date range" />
      </Card>
    );
  }

  const totalIncome = summaries.reduce((sum, s) => sum + s.income, 0);
  const totalExpense = summaries.reduce((sum, s) => sum + s.expense, 0);
  const totalNet = totalIncome - totalExpense;
  const totalRate = totalIncome === 0 ? 0 : Math.min(Math.max(totalNet / totalIncome, 0), 1);

  return (
    <Flex vertical gap={24}>
      <Row gutter={[24, 24]}>
        <Col xs={24} lg={14}>
          <IncomeExpenseChart summaries={summaries} />
        </Col>
        <Col xs={24} lg={10}>
          <CategoryDonut breakdown={expenseBreakdown} />
        </Col>
        <Col span={24}>
          <BalanceTrendChart points={balanceTrend} />
        </Col>
        <Col span={24}>
          <Card variant="outlined" title="Monthly Breakdown" styles={{ body: { paddingTop: 4 } }}>
            <Table<SummaryColumns>
              rowKey="month"
              size="middle"
              columns={COLUMNS}
              dataSource={summaries}
              pagination={{ pageSize: 12, hideOnSinglePage: true, size: 'small' }}
              scroll={{ x: 590 }}
              summary={() => (
                <Table.Summary fixed>
                  <Table.Summary.Row>
                    <Table.Summary.Cell index={0}>
                      <span style={{ fontWeight: 700, color: BRAND.ink }}>Total</span>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={1} align="right">
                      <CurrencyText value={totalIncome} tone="positive" weight={700} />
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={2} align="right">
                      <CurrencyText value={totalExpense} weight={700} />
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={3} align="right">
                      <CurrencyText
                        value={totalNet}
                        tone={totalNet >= 0 ? 'positive' : 'negative'}
                        weight={700}
                      />
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={4} align="right">
                      <span
                        style={{
                          fontWeight: 700,
                          color: BRAND.ink,
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {formatPercent(totalRate, 1)}
                      </span>
                    </Table.Summary.Cell>
                  </Table.Summary.Row>
                </Table.Summary>
              )}
            />
          </Card>
        </Col>
      </Row>
    </Flex>
  );
}
