'use client';

import { Flex, Progress } from 'antd';
import type { ProgressProps } from 'antd';

import { CurrencyText } from '@/components/atoms/CurrencyText';
import type { BudgetVsActual } from '@/domain/finance/types';
import { BRAND } from '@/lib/theme/palette';

export interface BudgetProgressItemProps {
  item: BudgetVsActual;
}

/**
 * One budget row: category label + usage %, a progress bar (capped at 100%
 * for the fill, raw % shown as text) and spent/limit/remaining amounts.
 */
export function BudgetProgressItem({ item }: BudgetProgressItemProps) {
  const pctWhole = Math.round(item.pct * 100);
  const barPercent = Math.min(pctWhole, 100);
  const over = item.remaining < 0;

  const status: ProgressProps['status'] =
    item.pct > 1 ? 'exception' : item.pct > 0.9 ? 'active' : 'success';

  return (
    <div style={{ padding: '10px 0' }}>
      <Flex justify="space-between" align="center" gap={12}>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 13,
            fontWeight: 500,
            color: BRAND.inkSoft,
          }}
        >
          <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: 4, background: item.color }} />
          {item.category}
        </span>
        <span
          style={{
            fontSize: 13,
            fontWeight: 600,
            fontVariantNumeric: 'tabular-nums',
            color: over ? BRAND.danger : BRAND.text,
          }}
        >
          {pctWhole}%
        </span>
      </Flex>

      <Progress
        percent={barPercent}
        status={status}
        strokeColor={item.color}
        trailColor={BRAND.border}
        showInfo={false}
        aria-label={`${item.category} budget usage ${pctWhole}%`}
      />

      <Flex justify="space-between" align="center" gap={12} style={{ fontSize: 12, color: BRAND.text }}>
        <span>
          Spent <CurrencyText value={item.actual} size={12} /> of{' '}
          <CurrencyText value={item.budgeted} size={12} />
        </span>
        {over ? (
          <span style={{ color: BRAND.danger, fontWeight: 600 }}>
            Over by <CurrencyText value={Math.abs(item.remaining)} size={12} tone="negative" />
          </span>
        ) : (
          <span>
            Left <CurrencyText value={item.remaining} size={12} tone="muted" />
          </span>
        )}
      </Flex>
    </div>
  );
}
