import { CURRENCY_CODE, CURRENCY_LOCALE } from '@/domain/finance/constants/currency';

const formatterCache = new Map<number, Intl.NumberFormat>();

function getFormatter(decimals: number): Intl.NumberFormat {
  const cached = formatterCache.get(decimals);
  if (cached) return cached;
  const formatter = new Intl.NumberFormat(CURRENCY_LOCALE, {
    style: 'currency',
    currency: CURRENCY_CODE,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  formatterCache.set(decimals, formatter);
  return formatter;
}

/** Formats a currency amount, e.g. 1234.5 → '$1,234.50'. */
export function formatCurrency(value: number, decimals = 2): string {
  return getFormatter(decimals).format(value);
}
