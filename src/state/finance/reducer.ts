import { DEFAULT_CURRENCY } from '@/domain/finance/constants/currencies';
import { DEFAULT_BUDGETS, MOCK_TRANSACTIONS, STARTING_BALANCE } from '@/domain/finance/mock';

import type { Budget } from '@/domain/finance/types';
import type { FinanceAction, FinanceState } from './FinanceContext.types';

/**
 * Deterministic seed used for the very first render (server + client are
 * byte-identical → no hydration mismatch) and by `RESET_TO_MOCK`.
 */
export function createSeedFinanceState(): FinanceState {
  return {
    transactions: [...MOCK_TRANSACTIONS],
    startingBalance: STARTING_BALANCE,
    currency: DEFAULT_CURRENCY,
    budgets: [...DEFAULT_BUDGETS],
    hydrated: false,
  };
}

/** Pure reducer — no side effects; persistence lives in the provider effects. */
export function financeReducer(state: FinanceState, action: FinanceAction): FinanceState {
  switch (action.type) {
    case 'HYDRATE':
      return { ...state, ...action.payload, hydrated: true };

    case 'ADD_TRANSACTION':
      return { ...state, transactions: [action.payload, ...state.transactions] };

    case 'UPDATE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.map((txn) =>
          txn.id === action.payload.id ? action.payload : txn,
        ),
      };

    case 'DELETE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.filter((txn) => txn.id !== action.payload.id),
      };

    case 'SET_STARTING_BALANCE':
      return { ...state, startingBalance: Math.max(0, action.payload) };

    case 'SET_CURRENCY':
      return { ...state, currency: action.payload };

    case 'SET_BUDGET': {
      const { category, monthlyLimit } = action.payload;
      const limit = Math.max(0, monthlyLimit);
      const exists = state.budgets.some((budget) => budget.category === category);
      const budgets: Budget[] = exists
        ? state.budgets.map((budget) =>
            budget.category === category ? { ...budget, monthlyLimit: limit } : budget,
          )
        : [...state.budgets, { category, monthlyLimit: limit }];
      return { ...state, budgets };
    }

    case 'RESET_TO_MOCK': {
      const seed = createSeedFinanceState();
      // Keep the current hydration status so persistence resumes immediately.
      return { ...seed, hydrated: state.hydrated };
    }

    default:
      return state;
  }
}
