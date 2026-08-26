import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';

import type { Transaction } from '../types/transaction.types';

/**
 * Narrows transactions to an inclusive `[start, end]` date range.
 * Comparison happens at day granularity so boundary dates are kept.
 */
export function filterTransactionsByDateRange(
  txns: readonly Transaction[],
  range: readonly [Dayjs, Dayjs],
): Transaction[] {
  const [start, end] = range;

  return txns.filter((txn) => {
    const date = dayjs(txn.date);
    return !date.isBefore(start, 'day') && !date.isAfter(end, 'day');
  });
}
