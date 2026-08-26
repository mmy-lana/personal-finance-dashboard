import type { Budget } from '../types/budget.types';
import type {
  ExpenseCategory,
} from '../types/transaction.types';

/**
 * Plausible monthly ceilings, one per expense category.
 * Seeded into the finance store; editable from the Budgets page.
 */
const BUDGET_LIMITS: Record<ExpenseCategory, number> = {
  Housing: 2300,
  'Food & Dining': 450,
  Transport: 180,
  Shopping: 220,
  Entertainment: 140,
  Health: 160,
  Utilities: 190,
  Travel: 300,
  Education: 120,
  'Other Expense': 150,
};

export const DEFAULT_BUDGETS: readonly Budget[] = Object.entries(BUDGET_LIMITS).map(
  ([category, monthlyLimit]) => ({
    category: category as ExpenseCategory,
    monthlyLimit,
  }),
);
