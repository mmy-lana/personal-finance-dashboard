export interface BalancePoint {
  /** 'YYYY-MM'. */
  month: string;
  /** Short display label, e.g. 'Jan'. */
  label: string;
  /** Cumulative running balance at month end. */
  balance: number;
  income: number;
  expense: number;
}
