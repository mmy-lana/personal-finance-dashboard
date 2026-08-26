import type {
  ExpenseCategory,
  IncomeCategory,
  TxnCategory,
} from '../types/transaction.types';

/** Canonical expense category list (display order). */
export const EXPENSE_CATEGORIES: readonly ExpenseCategory[] = [
  'Housing',
  'Food & Dining',
  'Transport',
  'Shopping',
  'Entertainment',
  'Health',
  'Utilities',
  'Travel',
  'Education',
  'Other Expense',
];

/** Canonical income category list (display order). */
export const INCOME_CATEGORIES: readonly IncomeCategory[] = [
  'Salary',
  'Freelance',
  'Investments',
  'Refunds',
  'Other Income',
];

const EXPENSE_CATEGORY_SET: ReadonlySet<string> = new Set(EXPENSE_CATEGORIES);

export function isExpenseCategory(category: TxnCategory): category is ExpenseCategory {
  return EXPENSE_CATEGORY_SET.has(category);
}

export function isIncomeCategory(category: TxnCategory): category is IncomeCategory {
  return !EXPENSE_CATEGORY_SET.has(category);
}

/** Human-facing labels for every category (identity map today, ready for i18n). */
export const CATEGORY_LABELS: Record<TxnCategory, string> = {
  Housing: 'Housing',
  'Food & Dining': 'Food & Dining',
  Transport: 'Transport',
  Shopping: 'Shopping',
  Entertainment: 'Entertainment',
  Health: 'Health',
  Utilities: 'Utilities',
  Travel: 'Travel',
  Education: 'Education',
  'Other Expense': 'Other Expense',
  Salary: 'Salary',
  Freelance: 'Freelance',
  Investments: 'Investments',
  Refunds: 'Refunds',
  'Other Income': 'Other Income',
};
