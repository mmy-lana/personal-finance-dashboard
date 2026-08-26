import dayjs from 'dayjs';

import type { PeriodPreset } from '@/types/common.types';
import type { Transaction } from '../types/transaction.types';

const PRESET_MONTHS: Record<PeriodPreset, number> = {
  '1M': 1,
  '6M': 6,
  '12M': 12,
};

/**
 * Narrows transactions to the trailing window of `preset` months, anchored
 * at the dataset's most recent month (not today) so mock data stays stable.
 */
export function filterTransactionsByPeriod(
  txns: readonly Transaction[],
  preset: PeriodPreset,
): Transaction[] {
  if (txns.length === 0) return [];

  const maxMonth = txns.reduce(
    (latest, txn) => (txn.date.slice(0, 7) > latest ? txn.date.slice(0, 7) : latest),
    '',
  );
  const months = PRESET_MONTHS[preset];
  const cutoff = dayjs(`${maxMonth}-01`)
    .subtract(months - 1, 'month')
    .format('YYYY-MM');

  return txns.filter((txn) => txn.date.slice(0, 7) >= cutoff);
}
