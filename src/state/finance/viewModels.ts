import type { BalancePoint } from '@/domain/finance/types';
import type { CategoryBreakdown } from '@/domain/finance/types';
import type { KpiSummary } from '@/domain/finance/types';
import type { MonthlySummary } from '@/domain/finance/types';
import type { Transaction } from '@/domain/finance/types';

/** Everything the dashboard renders, derived once per period/data change. */
export interface DashboardViewModel {
  summaries: MonthlySummary[];
  expenseBreakdown: CategoryBreakdown;
  balanceTrend: BalancePoint[];
  kpis: KpiSummary;
  recent: Transaction[];
}
