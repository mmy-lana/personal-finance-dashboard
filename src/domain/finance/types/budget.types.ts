import type { ExpenseCategory } from './transaction.types';

/** Monthly spending ceiling for one expense category. */
export interface Budget {
  category: ExpenseCategory;
  monthlyLimit: number;
}

/** Budget vs actual comparison row for a single month. */
export interface BudgetVsActual {
  category: ExpenseCategory;
  /** Monthly limit. */
  budgeted: number;
  /** Cleared expense total for the month. */
  actual: number;
  /** budgeted - actual; negative means overspent. */
  remaining: number;
  /** actual / budgeted, 0..1+ (0 when budgeted is 0). */
  pct: number;
  /** Category color from the brand palette. */
  color: string;
}
