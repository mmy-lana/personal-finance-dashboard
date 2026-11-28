'use client';

import { useFinance } from '@/state/finance/FinanceContext';

type Tone = 'default' | 'positive' | 'negative' | 'muted';
type Size = 'sm' | 'md' | 'lg';

export interface CurrencyTextProps {
  value: number;
  decimals?: number;
  /** Type step: sm 12px, md 13px, lg 16px. */
  size?: Size;
  tone?: Tone;
  /** Prints the figure at the strong weight (row totals, not prose). */
  strong?: boolean;
}

/**
 * A money figure bound to the active currency.
 *
 * Sizes come from the type scale rather than raw pixels, and the tone is semantic
 * — `positive` is money in, `negative` is money out — so a figure never carries a
 * literal colour from a call site.
 */
export function CurrencyText({
  value,
  decimals,
  size = 'md',
  tone = 'default',
  strong = false,
}: CurrencyTextProps) {
  const { formatCurrency: formatBound } = useFinance();
  const className = `ff-amount ff-amount-${size} ff-tone-${tone}${strong ? ' ff-amount-strong' : ''}`;

  return <span className={className}>{formatBound(value, decimals)}</span>;
}
