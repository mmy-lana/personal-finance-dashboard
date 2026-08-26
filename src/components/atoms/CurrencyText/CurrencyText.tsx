'use client';

import { formatCurrency } from '@/lib/format/formatCurrency';
import { BRAND } from '@/lib/theme/palette';

type Tone = 'default' | 'positive' | 'negative' | 'muted';

export interface CurrencyTextProps {
  value: number;
  decimals?: number;
  /** Font size in px. */
  size?: number;
  /** CSS font-weight. */
  weight?: number;
  tone?: Tone;
}

const TONE_COLORS: Record<Tone, string> = {
  default: BRAND.ink,
  positive: BRAND.accent,
  negative: BRAND.danger,
  muted: BRAND.text,
};

/** Formatted currency span with tabular numerals. Pure presentational atom. */
export function CurrencyText({
  value,
  decimals = 2,
  size = 14,
  weight = 600,
  tone = 'default',
}: CurrencyTextProps) {
  return (
    <span
      style={{
        color: TONE_COLORS[tone],
        fontSize: size,
        fontWeight: weight,
        fontVariantNumeric: 'tabular-nums',
        whiteSpace: 'nowrap',
      }}
    >
      {formatCurrency(value, decimals)}
    </span>
  );
}
