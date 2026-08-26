import { CURRENCY_SYMBOL } from '@/domain/finance/constants/currency';
import { formatCurrency } from '@/lib/format/formatCurrency';
import { formatMonth } from '@/lib/format/formatMonth';

function trimTrailingZero(value: string): string {
  return value.endsWith('.0') ? value.slice(0, -2) : value;
}

/**
 * Compact Y-axis currency ticks with an explicit symbol:
 * 1200 → '$1.2k', 3_400_000 → '$3.4M'. Symbol comes from the active currency.
 */
export function axisTickCurrency(value: number, symbol: string = CURRENCY_SYMBOL): string {
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);

  if (abs >= 1_000_000) {
    return `${sign}${symbol}${trimTrailingZero((abs / 1_000_000).toFixed(1))}M`;
  }
  if (abs >= 1_000) {
    return `${sign}${symbol}${trimTrailingZero((abs / 1_000).toFixed(1))}k`;
  }
  return `${sign}${symbol}${Math.round(abs)}`;
}

/** Full-precision currency for tooltip rows. */
export function tooltipCurrency(value: number | string): string {
  return formatCurrency(Number(value));
}

/** X-axis month labels: '2025-09' → 'Sep'; non-ISO values pass through. */
export function monthTickLabel(value: string): string {
  return /^\d{4}-\d{2}$/.test(value) ? formatMonth(value) : value;
}
