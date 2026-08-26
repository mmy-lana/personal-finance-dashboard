'use client';

import { CurrencyText } from '@/components/atoms/CurrencyText';

import { formatPercent } from '@/lib/format/formatPercent';
import { BRAND } from '@/lib/theme/palette';

export interface CategoryLegendItemProps {
  color: string;
  label: string;
  amount: number;
  /** 0..1 fraction of the total. */
  share: number;
}

/** Donut legend row: color dot, category label, amount and share. */
export function CategoryLegendItem({ color, label, amount, share }: CategoryLegendItemProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '6px 0',
      }}
    >
      <span
        aria-hidden="true"
        style={{ width: 10, height: 10, borderRadius: 5, background: color, flexShrink: 0 }}
      />
      <span
        style={{
          flex: 1,
          minWidth: 0,
          fontSize: 13,
          color: BRAND.inkSoft,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </span>
      <CurrencyText value={amount} size={13} />
      <span
        style={{
          fontSize: 12,
          color: BRAND.textMuted,
          width: 48,
          textAlign: 'right',
          fontVariantNumeric: 'tabular-nums',
          flexShrink: 0,
        }}
      >
        {formatPercent(share, 1)}
      </span>
    </div>
  );
}
