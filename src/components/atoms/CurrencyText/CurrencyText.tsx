'use client';

import { useFinance } from '@/state/finance/FinanceContext';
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

/** Formatted currency span with tabular numerals; bound to the active currency. */
export function CurrencyText({
  value,
  decimals,
  size = 14,
  weight = 600,
  tone = 'default',
}: CurrencyTextProps) {
  const { formatCurrency: formatBound } = useFinance();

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
      {formatBound(value, decimals)}
    </span>
  );
}
