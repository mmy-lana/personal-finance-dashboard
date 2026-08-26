export interface KpiSummary {
  totalIncome: number;
  totalExpense: number;
  /** totalIncome - totalExpense */
  netSavings: number;
  /** netSavings / totalIncome, 0..1 (0 when totalIncome === 0). */
  savingsRate: number;
  /** Month-over-month change of the latest month vs the prior one, signed ratio. 0 when not computable. */
  incomeDelta: number;
  /** Signed ratio; positive means expenses grew (bad). 0 when not computable. */
  expenseDelta: number;
  /** Signed ratio of percentage points stored as a ratio (e.g. +0.032 = +3.2 pp). 0 when not computable. */
  savingsRateDelta: number;
}
