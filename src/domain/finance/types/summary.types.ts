export interface MonthlySummary {
  /** 'YYYY-MM'. */
  month: string;
  /** Short display label, e.g. 'Jan'. */
  label: string;
  /** Sum of income amounts in the month. */
  income: number;
  /** Sum of expense amounts in the month. */
  expense: number;
  /** income - expense */
  net: number;
  /** net / income, clamped to 0..1 (0 when income === 0). */
  savingsRate: number;
}
