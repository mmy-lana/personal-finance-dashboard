'use client';

import { EditOutlined } from '@ant-design/icons';
import { Button, Card, Divider, Empty, Flex, InputNumber, Popover, Space } from 'antd';
import { useState } from 'react';

import { BudgetProgressItem } from '@/components/molecules/BudgetProgressItem';
import { CurrencyText } from '@/components/atoms/CurrencyText';
import type { BudgetVsActual, ExpenseCategory } from '@/domain/finance/types';
import { useFinance } from '@/state/finance/FinanceContext';
import { BRAND } from '@/lib/theme/palette';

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
        <Space direction="vertical" size={12}>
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
 * Monthly budgets card: progress rows sorted by usage (from the page's
 * selector), inline per-category limit editing and a totals footer.
 */
export function BudgetsOverview({ monthLabel, items }: BudgetsOverviewProps) {
  const totalBudgeted = items.reduce((sum, item) => sum + item.budgeted, 0);
  const totalSpent = items.reduce((sum, item) => sum + item.actual, 0);
  const totalRemaining = totalBudgeted - totalSpent;

  if (items.length === 0) {
    return (
      <Card variant="outlined" title="Monthly Budgets">
        <Empty description="No budgets configured for this dataset" />
      </Card>
    );
  }

  return (
    <Card
      variant="outlined"
      title="Monthly Budgets"
      extra={<span style={{ fontSize: 13, color: BRAND.text }}>{monthLabel}</span>}
      styles={{ body: { paddingTop: 8 } }}
    >
      {items.map((item) => (
        <div key={item.category} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <BudgetProgressItem item={item} />
          </div>
          <LimitEditor category={item.category} monthlyLimit={item.budgeted} />
        </div>
      ))}

      <Divider style={{ margin: '16px 0 12px' }} />
      <Flex justify="space-between" align="center" gap={12} wrap="wrap">
        <span style={{ fontSize: 13, color: BRAND.text }}>
          Total budgeted <CurrencyText value={totalBudgeted} size={14} />
        </span>
        <span style={{ fontSize: 13, color: BRAND.text }}>
          Spent <CurrencyText value={totalSpent} size={14} tone="negative" />
        </span>
        <span
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: totalRemaining < 0 ? BRAND.danger : BRAND.accent,
          }}
        >
          Remaining{' '}
          <CurrencyText
            value={totalRemaining}
            size={14}
            tone={totalRemaining < 0 ? 'negative' : 'positive'}
          />
        </span>
      </Flex>
    </Card>
  );
}
