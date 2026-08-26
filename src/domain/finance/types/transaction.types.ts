export type TxnType = 'income' | 'expense';
export type TxnStatus = 'completed' | 'pending' | 'failed';

export type ExpenseCategory =
  | 'Housing'
  | 'Food & Dining'
  | 'Transport'
  | 'Shopping'
  | 'Entertainment'
  | 'Health'
  | 'Utilities'
  | 'Travel'
  | 'Education'
  | 'Other Expense';

export type IncomeCategory =
  | 'Salary'
  | 'Freelance'
  | 'Investments'
  | 'Refunds'
  | 'Other Income';

export type TxnCategory = ExpenseCategory | IncomeCategory;

export interface Transaction {
  id: string;
  /** ISO date, 'YYYY-MM-DD'. */
  date: string;
  description: string;
  category: TxnCategory;
  type: TxnType;
  /** Always >= 0, in the account currency. */
  amount: number;
  account: string;
  status: TxnStatus;
}
