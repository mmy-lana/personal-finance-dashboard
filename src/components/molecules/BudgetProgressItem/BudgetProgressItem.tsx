'use client';

import { CurrencyText } from '@/components/atoms/CurrencyText';
import type { BudgetVsActual } from '@/domain/finance/types';

export interface BudgetProgressItemProps {
  item: BudgetVsActual;
}

const PERCENT = 100;

/**
 * One budget line: category, usage, a hairline measure and the money behind it.
 *
 * The bar is drawn here rather than with antd's `Progress` so it can be 3px tall
 * with square ends and a single colour — a printed measure against a running total,
 * not a status pill. It is decorative: the percentage is printed as text next to
 * it, so the fill is hidden from assistive technology.
 */
export function BudgetProgressItem({ item }: BudgetProgressItemProps) {
  const pctWhole = Math.round(item.pct * PERCENT);
  const fill = Math.min(pctWhole, PERCENT);
  const over = item.remaining < 0;

  return (
    <div className="ff-budget-row">
      <div className="ff-budget-head">
        <span className="ff-budget-category">
          <span aria-hidden="true" className="ff-legend-swatch" style={{ background: item.color }} />
          {item.category}
        </span>
        <span className={`ff-budget-pct${over ? ' ff-tone-negative' : ''}`}>{pctWhole}%</span>
      </div>

      <span className="ff-measure ff-measure-strong" aria-hidden="true">
        <span className="ff-measure-fill" style={{ width: `${fill}%`, background: item.color }} />
      </span>

      <div className="ff-budget-money">
        <span>
          Spent <CurrencyText value={item.actual} size="sm" /> of{' '}
          <CurrencyText value={item.budgeted} size="sm" />
        </span>
        {over ? (
          <span className="ff-tone-negative ff-amount-strong">
            Over by <CurrencyText value={Math.abs(item.remaining)} size="sm" tone="negative" />
          </span>
        ) : (
          <span>
            Left <CurrencyText value={item.remaining} size="sm" tone="muted" />
          </span>
        )}
      </div>
    </div>
  );
}
