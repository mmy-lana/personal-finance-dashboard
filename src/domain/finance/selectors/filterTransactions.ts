import type { Transaction, TxnStatus, TxnType } from '../types/transaction.types';

/** Facet filters applied client-side to the transactions table. */
export interface TransactionFilters {
  /** Case-insensitive "contains" match against description. */
  search?: string;
  /** Empty/undefined → all categories. */
  categories?: readonly string[];
  /** Empty/undefined → all accounts. */
  accounts?: readonly string[];
  /** 'all' or undefined → both types. */
  type?: TxnType | 'all';
  /** Empty/undefined → all statuses. */
  statuses?: readonly TxnStatus[];
}

/**
 * Pure facet filter over transactions. Every dimension is AND-combined;
 * within a dimension any listed value matches.
 */
export function filterTransactions(
  txns: readonly Transaction[],
  filters: TransactionFilters,
): Transaction[] {
  const search = (filters.search ?? '').trim().toLowerCase();
  const categorySet =
    filters.categories && filters.categories.length > 0
      ? new Set<string>(filters.categories)
      : null;
  const accountSet =
    filters.accounts && filters.accounts.length > 0 ? new Set<string>(filters.accounts) : null;
  const statusSet =
    filters.statuses && filters.statuses.length > 0 ? new Set<TxnStatus>(filters.statuses) : null;
  const type = filters.type;

  return txns.filter((txn) => {
    if (search !== '' && !txn.description.toLowerCase().includes(search)) return false;
    if (categorySet && !categorySet.has(txn.category)) return false;
    if (accountSet && !accountSet.has(txn.account)) return false;
    if (type !== undefined && type !== 'all' && txn.type !== type) return false;
    if (statusSet && !statusSet.has(txn.status)) return false;
    return true;
  });
}
