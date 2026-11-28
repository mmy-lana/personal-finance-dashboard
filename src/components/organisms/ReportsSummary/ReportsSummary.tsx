'use client';

import { Empty, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useEffect, useRef } from 'react';

import { CurrencyText } from '@/components/atoms/CurrencyText';
import { DocumentCard } from '@/components/molecules/DocumentCard';
import { BalanceTrendChart } from '@/components/organisms/BalanceTrendChart';
import { CategoryDonut } from '@/components/organisms/CategoryDonut';
import { IncomeExpenseChart } from '@/components/organisms/IncomeExpenseChart';
import type { BalancePoint, CategoryBreakdown, MonthlySummary } from '@/domain/finance/types';
import { formatMonthLong } from '@/lib/format/formatMonth';
import { formatPercent } from '@/lib/format/formatPercent';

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
    render: (_label, record) => (
      <span className="ff-amount ff-amount-md ff-amount-strong ff-tone-default">
        {formatMonthLong(record.month)}
      </span>
    ),
  },
  {
    title: 'Income',
    dataIndex: 'income',
    key: 'income',
    align: 'right',
    render: (income: number) => <CurrencyText value={income} tone="positive" />,
  },
  {
    title: 'Expense',
    dataIndex: 'expense',
    key: 'expense',
    align: 'right',
    render: (expense: number) => <CurrencyText value={expense} />,
  },
  {
    title: 'Net',
    dataIndex: 'net',
    key: 'net',
    align: 'right',
    render: (net: number) => <CurrencyText value={net} tone={net >= 0 ? 'positive' : 'negative'} />,
  },
  {
    title: 'Savings rate',
    dataIndex: 'savingsRate',
    key: 'savingsRate',
    align: 'right',
    render: (rate: number) => <span className="ff-rate">{formatPercent(rate, 1)}</span>,
  },
];

/**
 * Range-scoped report body: the two comparison charts, the balance trend, and a
 * per-month table closed by a totals row — the same shape as the budgets card, so
 * the two pages read as chapters of one document.
 */
export function ReportsSummary({ summaries, expenseBreakdown, balanceTrend }: ReportsSummaryProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);

  // antd owns the horizontal-scroll container (.ant-table-content) as internal
  // DOM; make it keyboard-focusable with an accessible name so keyboard users
  // can scroll clipped columns (WCAG 2.1.1; axe scrollable-region-focusable).
  useEffect(() => {
    const scroller = wrapperRef.current?.querySelector('.ant-table-content');
    if (scroller) {
      scroller.setAttribute('tabindex', '0');
      scroller.setAttribute('role', 'region');
      scroller.setAttribute('aria-label', 'Monthly breakdown (scrollable table region)');
    }
  });

  if (summaries.length === 0) {
    return (
      <DocumentCard title="Monthly breakdown">
        <Empty description="No transactions in the selected date range" />
      </DocumentCard>
    );
  }

  const totalIncome = summaries.reduce((sum, s) => sum + s.income, 0);
  const totalExpense = summaries.reduce((sum, s) => sum + s.expense, 0);
  const totalNet = totalIncome - totalExpense;
  const totalRate = totalIncome === 0 ? 0 : totalNet / totalIncome;

  return (
    <div className="ff-stack">
      <div className="ff-grid ff-grid-2">
        <IncomeExpenseChart summaries={summaries} />
        <CategoryDonut breakdown={expenseBreakdown} />
      </div>

      <BalanceTrendChart points={balanceTrend} />

      <DocumentCard title="Monthly breakdown" bodyPaddingTop={4}>
        <div ref={wrapperRef}>
          <Table<SummaryColumns>
            rowKey="month"
            size="middle"
            columns={COLUMNS}
            dataSource={summaries}
            pagination={{ pageSize: 12, hideOnSinglePage: true, size: 'small' }}
            scroll={{ x: 600 }}
            summary={() => (
              <Table.Summary fixed>
                <Table.Summary.Row>
                  <Table.Summary.Cell index={0}>
                    <span className="ff-amount ff-amount-md ff-amount-strong ff-tone-default">
                      Total
                    </span>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={1} align="right">
                    <CurrencyText value={totalIncome} tone="positive" strong />
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={2} align="right">
                    <CurrencyText value={totalExpense} strong />
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={3} align="right">
                    <CurrencyText
                      value={totalNet}
                      tone={totalNet >= 0 ? 'positive' : 'negative'}
                      strong
                    />
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={4} align="right">
                    <span className="ff-rate ff-rate-strong">{formatPercent(totalRate, 1)}</span>
                  </Table.Summary.Cell>
                </Table.Summary.Row>
              </Table.Summary>
            )}
          />
        </div>
      </DocumentCard>
    </div>
  );
}
