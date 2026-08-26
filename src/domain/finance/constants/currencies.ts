/** Currency codes supported by the runtime formatter and Settings selector. */
export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'JPY';

export interface CurrencyConfig {
  code: string;
  /** BCP-47 locale driving Intl.NumberFormat grouping/symbols. */
  locale: string;
  symbol: string;
  label: string;
}

/** Canonical currency table — single source of truth for formatting + Settings UI. */
export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: 'USD', locale: 'en-US', symbol: '$', label: 'US Dollar' },
  EUR: { code: 'EUR', locale: 'de-DE', symbol: '€', label: 'Euro' },
  GBP: { code: 'GBP', locale: 'en-GB', symbol: '£', label: 'British Pound' },
  JPY: { code: 'JPY', locale: 'ja-JP', symbol: '¥', label: 'Japanese Yen' },
};

export const DEFAULT_CURRENCY: CurrencyCode = 'USD';

/** Default fraction digits per currency when none is requested (JPY has none). */
export const CURRENCY_DECIMALS: Record<CurrencyCode, number> = {
  USD: 2,
  EUR: 2,
  GBP: 2,
  JPY: 0,
};
