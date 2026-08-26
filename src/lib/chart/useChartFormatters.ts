'use client';

import { useMemo } from 'react';

import { CURRENCIES, CURRENCY_DECIMALS } from '@/domain/finance/constants/currencies';
import type { CurrencyCode } from '@/domain/finance/constants/currencies';
import { useFinance } from '@/state/finance/FinanceContext';
import { formatCurrency } from '@/lib/format/formatCurrency';
import { axisTickCurrency } from './formatters';

export interface ChartFormatters {
  /** Active currency code (handy for aria labels / keys). */
  currencyCode: CurrencyCode;
  /** Compact axis ticks with the active symbol: 1200 → '$1.2k'. */
  axisCurrency: (value: number) => string;
  /** Full-precision amounts for tooltip rows. */
  tooltipCurrency: (value: number | string) => string;
  /** General-purpose bound formatter; decimals default per currency. */
  format: (value: number, decimals?: number) => string;
}

/**
 * Chart formatters bound to the finance store's active currency.
 * Re-created only when the currency changes; every chart consumes these so a
 * Settings switch reformats axes and tooltips instantly.
 */
export function useChartFormatters(): ChartFormatters {
  const { currency } = useFinance();

  return useMemo(() => {
    const config = CURRENCIES[currency];
    const decimals = CURRENCY_DECIMALS[currency];

    return {
      currencyCode: currency,
      axisCurrency: (value) => axisTickCurrency(value, config.symbol),
      tooltipCurrency: (value) =>
        formatCurrency(Number(value), decimals, currency, config.locale),
      format: (value, valueDecimals) =>
        formatCurrency(value, valueDecimals ?? decimals, currency, config.locale),
    };
  }, [currency]);
}
