'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';
import type { ReactNode } from 'react';

import type { Budget, Transaction } from '@/domain/finance/types';
import type { CurrencyCode } from '@/domain/finance/constants/currencies';
import { CURRENCIES, CURRENCY_DECIMALS } from '@/domain/finance/constants/currencies';
import { formatCurrency as formatCurrencyBase } from '@/lib/format/formatCurrency';

import { createSeedFinanceState, financeReducer } from './reducer';
import { loadFinanceState, saveFinanceState } from './storage';
import type { FinanceContextValue, FinanceState } from './FinanceContext.types';

const FinanceContext = createContext<FinanceContextValue | null>(null);

export interface FinanceProviderProps {
  children: ReactNode;
}

/**
 * Owns the client-side finance store: deterministic seed → post-mount
 * localStorage hydration (flips `hydrated`) → persistence on every change
 * once hydrated. All derived data is computed by pure domain selectors.
 */
export function FinanceProvider({ children }: FinanceProviderProps) {
  const [state, dispatch] = useReducer(financeReducer, undefined, createSeedFinanceState);

  // Hydrate once after mount; HYDRATE always flips `hydrated` so later
  // mutations persist even for first-time visitors (seed gets stored).
  useEffect(() => {
    const stored = loadFinanceState();
    dispatch({ type: 'HYDRATE', payload: stored ?? {} });
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    saveFinanceState(state);
  }, [state]);

  const addTransaction = useCallback((input: Omit<Transaction, 'id'>) => {
    dispatch({ type: 'ADD_TRANSACTION', payload: { ...input, id: crypto.randomUUID() } });
  }, []);

  const updateTransaction = useCallback((txn: Transaction) => {
    dispatch({ type: 'UPDATE_TRANSACTION', payload: txn });
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    dispatch({ type: 'DELETE_TRANSACTION', payload: { id } });
  }, []);

  const setStartingBalance = useCallback((startingBalance: number) => {
    dispatch({ type: 'SET_STARTING_BALANCE', payload: startingBalance });
  }, []);

  const setCurrency = useCallback((currency: CurrencyCode) => {
    dispatch({ type: 'SET_CURRENCY', payload: currency });
  }, []);

  const setBudget = useCallback((category: Budget['category'], monthlyLimit: number) => {
    dispatch({ type: 'SET_BUDGET', payload: { category, monthlyLimit } });
  }, []);

  const resetToMock = useCallback(() => {
    dispatch({ type: 'RESET_TO_MOCK' });
  }, []);

  const formatCurrency = useCallback(
    (value: number, decimals?: number) =>
      formatCurrencyBase(
        value,
        decimals ?? CURRENCY_DECIMALS[state.currency],
        state.currency,
        CURRENCIES[state.currency].locale,
      ),
    [state.currency],
  );

  const value = useMemo<FinanceContextValue>(
    () => ({
      ...state,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      setStartingBalance,
      setCurrency,
      setBudget,
      resetToMock,
      formatCurrency,
    }),
    [
      state,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      setStartingBalance,
      setCurrency,
      setBudget,
      resetToMock,
      formatCurrency,
    ],
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

/** Accessor for the finance store; throws when used outside the provider. */
export function useFinance(): FinanceContextValue {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
}

export type { FinanceState };
