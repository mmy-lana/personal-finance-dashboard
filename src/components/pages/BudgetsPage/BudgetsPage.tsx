'use client';

import { DatePicker, Empty } from 'antd';
import dayjs from 'dayjs';
import { useMemo, useState } from 'react';

import { PageHeader } from '@/components/atoms/PageHeader';
import { BudgetsOverview } from '@/components/organisms/BudgetsOverview';
import { computeBudgetVsActual } from '@/domain/finance/selectors';
import { formatMonthLong } from '@/lib/format/formatMonth';
import { useFinance } from '@/state/finance/FinanceContext';
import { useHeaderActions } from '@/state/ui/HeaderActionsContext';

/**
 * `/budgets` — monthly budget vs actual. Holds the selected month (defaults
 * to the dataset's latest month), derives comparison rows from the store and
 * publishes the month picker as a header action.
 */
export function BudgetsPage() {
  const { transactions, budgets } = useFinance();

  const latestMonth = useMemo(() => {
    return transactions.reduce(
      (latest, txn) => (txn.date.slice(0, 7) > latest ? txn.date.slice(0, 7) : latest),
      '',
    );
  }, [transactions]);

  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const month = selectedMonth ?? latestMonth;

  const items = useMemo(
    () => computeBudgetVsActual(transactions, budgets, month),
    [transactions, budgets, month],
  );

  const headerActions = useMemo(() => {
    if (!latestMonth) return null;
    return (
      <DatePicker
        picker="month"
        allowClear={false}
        aria-label="Budget month"
        value={month ? dayjs(`${month}-01`) : null}
        onChange={(value) => setSelectedMonth(value ? value.format('YYYY-MM') : null)}
      />
    );
  }, [latestMonth, month]);
  useHeaderActions(headerActions);

  return (
    <div className="ff-stack">
      <PageHeader
        eyebrow="Plan"
        title="Budgets"
        meta={`Month against plan, category by category${latestMonth ? ` · ${formatMonthLong(month)}` : ''}`}
      />
      {!latestMonth ? (
        <Empty description="No transactions available to budget against" />
      ) : (
        <BudgetsOverview monthLabel={formatMonthLong(month)} items={items} />
      )}
    </div>
  );
}
