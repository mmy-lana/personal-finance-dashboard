'use client';

import { Grid } from 'antd';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

import { CategoryLegendItem } from '@/components/molecules/CategoryLegendItem';
import { ChartCard } from '@/components/molecules/ChartCard';
import type { CategoryBreakdown } from '@/domain/finance/types';
import { renderTooltip } from '@/lib/chart/CustomTooltip';
import { DONUT_PROPS } from '@/lib/chart/chartTheme';
import { useChartFormatters } from '@/lib/chart/useChartFormatters';

export interface CategoryDonutProps {
  /** Expense breakdown for the active period window. */
  breakdown: CategoryBreakdown;
}

/** Plot sizes for the ring, resolved per breakpoint without touching the card. */
const PLOT_SIZE = { desktop: 210, mobile: 200 } as const;

/**
 * Expense donut with the period total in its centre and a share legend beside it.
 *
 * The ring and the legend sit in one row on desktop and stack on mobile; the legend
 * scrolls inside a bounded region so ten categories never push the card open. No
 * fixed card height is imposed — the content decides it.
 */
export function CategoryDonut({ breakdown }: CategoryDonutProps) {
  const screens = Grid.useBreakpoint();
  // SSR-safe default: assume desktop until breakpoints resolve (see REL-001).
  const isDesktop = screens.md !== false;
  const size = isDesktop ? PLOT_SIZE.desktop : PLOT_SIZE.mobile;
  const { format: formatBound } = useChartFormatters();
  const total = breakdown.reduce((sum, item) => sum + item.amount, 0);

  return (
    <ChartCard
      title="Where money goes"
      subtitle="Expenses by category"
      ariaLabel={`Expense breakdown by category, total ${formatBound(total, 0)}`}
    >
      <div className={`ff-donut${isDesktop ? '' : ' ff-donut-stacked'}`}>
        <div className="ff-donut-plot" style={{ width: size, height: size }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={breakdown} dataKey="amount" nameKey="category" {...DONUT_PROPS}>
                {breakdown.map((item) => (
                  <Cell key={item.category} fill={item.color} />
                ))}
              </Pie>
              <Tooltip content={renderTooltip} />
            </PieChart>
          </ResponsiveContainer>
          <div className="ff-donut-total">
            <span className="ff-donut-total-label">Total spent</span>
            <span className="ff-donut-total-value">{formatBound(total, 0)}</span>
          </div>
        </div>

        <div
          role="group"
          aria-label="Expense category legend"
          tabIndex={0}
          className={`ff-donut-legend${isDesktop ? ' ff-donut-legend-scroll' : ''}`}
        >
          {breakdown.map((item) => (
            <CategoryLegendItem
              key={item.category}
              color={item.color}
              label={item.category}
              amount={item.amount}
              share={item.share}
            />
          ))}
        </div>
      </div>
    </ChartCard>
  );
}
