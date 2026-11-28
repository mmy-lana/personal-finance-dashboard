'use client';

import { CurrencyText } from '@/components/atoms/CurrencyText';
import { formatPercent } from '@/lib/format/formatPercent';

export interface CategoryLegendItemProps {
  color: string;
  label: string;
  amount: number;
  /** 0..1 fraction of the total. */
  share: number;
}

/**
 * Legend row for the expense donut: category swatch, label, amount and share.
 *
 * The swatch is square rather than a dot so it reads as a printed key, and the
 * share column has a fixed width with tabular figures so the values stack.
 */
export function CategoryLegendItem({ color, label, amount, share }: CategoryLegendItemProps) {
  return (
    <div className="ff-legend-row">
      <span aria-hidden="true" className="ff-legend-swatch" style={{ background: color }} />
      <span className="ff-legend-label">{label}</span>
      <CurrencyText value={amount} size="sm" />
      <span className="ff-legend-share">{formatPercent(share, 1)}</span>
    </div>
  );
}
