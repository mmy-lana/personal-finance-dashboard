import type { CurrencyCode } from '@/domain/finance/constants/currencies';
import type { Budget, Transaction } from '@/domain/finance/types';

/** Full client-side finance store state. */
export interface FinanceState {
  /** Seeded from MOCK_TRANSACTIONS; fully dynamic afterward. */
  transactions: Transaction[];
  /** Balance before the first known month; seeds the balance trend. */
  startingBalance: number;
  currency: CurrencyCode;
  /** Monthly category budgets; seeded from DEFAULT_BUDGETS, editable per row. */
  budgets: Budget[];
  /** False until the post-mount localStorage hydration has been applied. */
  hydrated: boolean;
}

export type FinanceAction =
  | { type: 'HYDRATE'; payload: Partial<FinanceState> }
  | { type: 'ADD_TRANSACTION'; payload: Transaction }
  | { type: 'UPDATE_TRANSACTION'; payload: Transaction }
  | { type: 'DELETE_TRANSACTION'; payload: { id: string } }
  | { type: 'SET_STARTING_BALANCE'; payload: number }
  | { type: 'SET_CURRENCY'; payload: CurrencyCode }
  | { type: 'SET_BUDGET'; payload: { category: Budget['category']; monthlyLimit: number } }
  | { type: 'RESET_TO_MOCK' };

/** Everything pages consume from the finance store. */
export interface FinanceContextValue extends FinanceState {
  addTransaction: (input: Omit<Transaction, 'id'>) => void;
  updateTransaction: (txn: Transaction) => void;
  deleteTransaction: (id: string) => void;
  setStartingBalance: (startingBalance: number) => void;
  setCurrency: (currency: CurrencyCode) => void;
  setBudget: (category: Budget['category'], monthlyLimit: number) => void;
  resetToMock: () => void;
  /** Bound to the active state currency; reformats everywhere on change. */
  formatCurrency: (value: number, decimals?: number) => string;
}
