'use client';

import { EditOutlined } from '@ant-design/icons';
import { Button, Empty, Flex, InputNumber, Popover, Space } from 'antd';
import { useState } from 'react';

import { BudgetProgressItem } from '@/components/molecules/BudgetProgressItem';
import { DocumentCard } from '@/components/molecules/DocumentCard';
import { CurrencyText } from '@/components/atoms/CurrencyText';
import type { BudgetVsActual, ExpenseCategory } from '@/domain/finance/types';
import { useFinance } from '@/state/finance/FinanceContext';

export interface BudgetsOverviewProps {
  /** Long display label of the selected month, e.g. 'August 2026'. */
  monthLabel: string;
  items: BudgetVsActual[];
}

interface LimitEditorProps {
  category: ExpenseCategory;
  monthlyLimit: number;
}

/** Per-row limit editor; commits on Save so partial typing never reflows bars. */
function LimitEditor({ category, monthlyLimit }: LimitEditorProps) {
  const { setBudget } = useFinance();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<number | null>(monthlyLimit);

  return (
    <Popover
      trigger="click"
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setDraft(monthlyLimit);
      }}
      title={`Edit ${category} budget`}
      content={
        <Space direction="vertical" size="small">
          <InputNumber
            aria-label={`${category} monthly limit`}
            min={0}
            max={1_000_000}
            step={50}
            precision={0}
            value={draft}
            onChange={(value) => setDraft(value)}
            style={{ width: 160 }}
          />
          <Flex justify="flex-end" gap={8}>
            <Button size="small" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              type="primary"
              size="small"
              disabled={draft === null || draft < 0}
              onClick={() => {
                if (draft === null) return;
                setBudget(category, draft);
                setOpen(false);
              }}
            >
              Save
            </Button>
          </Flex>
        </Space>
      }
    >
      <Button type="text" size="small" icon={<EditOutlined />} aria-label={`Edit ${category} budget`} />
    </Popover>
  );
}

/**
 * Monthly budgets card: one row per category, sorted by usage by the page's
 * selector, with inline limit editing and a totals footer that closes the ledger
 * like a statement total.
 */
export function BudgetsOverview({ monthLabel, items }: BudgetsOverviewProps) {
  const totalBudgeted = items.reduce((sum, item) => sum + item.budgeted, 0);
  const totalSpent = items.reduce((sum, item) => sum + item.actual, 0);
  const totalRemaining = totalBudgeted - totalSpent;

  if (items.length === 0) {
    return (
      <DocumentCard title="Monthly budgets">
        <Empty description="No budgets configured for this dataset" />
      </DocumentCard>
    );
  }

  return (
    <DocumentCard
      title="Monthly budgets"
      extra={<span className="ff-card-aside">{monthLabel}</span>}
      bodyPaddingTop={4}
    >
      {items.map((item) => (
        <div key={item.category} className="ff-budget-line">
          <div className="ff-budget-line-main">
            <BudgetProgressItem item={item} />
          </div>
          <LimitEditor category={item.category} monthlyLimit={item.budgeted} />
        </div>
      ))}

      <dl className="ff-totals">
        <div className="ff-totals-row">
          <dt>Total budgeted</dt>
          <dd>
            <CurrencyText value={totalBudgeted} size="md" />
          </dd>
        </div>
        <div className="ff-totals-row">
          <dt>Spent</dt>
          <dd>
            <CurrencyText value={totalSpent} size="md" tone="negative" />
          </dd>
        </div>
        <div className="ff-totals-row ff-totals-row-strong">
          <dt>Remaining</dt>
          <dd>
            <CurrencyText
              value={totalRemaining}
              size="md"
              tone={totalRemaining < 0 ? 'negative' : 'positive'}
              strong
            />
          </dd>
        </div>
      </dl>
    </DocumentCard>
  );
}
