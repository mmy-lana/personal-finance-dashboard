import { CURRENCY_CODE, CURRENCY_LOCALE } from '@/domain/finance/constants/currency';

/**
 * Cache keyed by `${currency}:${locale}:${decimals}` — one Intl.NumberFormat
 * instance per combination, reused across every call site.
 */
const formatterCache = new Map<string, Intl.NumberFormat>();

function getFormatter(decimals: number, currency: string, locale: string): Intl.NumberFormat {
  const key = `${currency}:${locale}:${decimals}`;
  const cached = formatterCache.get(key);
  if (cached) return cached;

  const formatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  formatterCache.set(key, formatter);
  return formatter;
}

/**
 * Formats a currency amount, e.g. 1234.5 → '$1,234.50'.
 * Currency/locale are optional so existing USD call sites stay unchanged;
 * the finance context passes its active values to reformat everywhere.
 */
export function formatCurrency(
  value: number,
  decimals = 2,
  currency: string = CURRENCY_CODE,
  locale: string = CURRENCY_LOCALE,
): string {
  return getFormatter(decimals, currency, locale).format(value);
}
