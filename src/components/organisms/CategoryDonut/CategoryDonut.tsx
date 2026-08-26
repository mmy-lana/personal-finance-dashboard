'use client';

import { Grid } from 'antd';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

import type { CategoryBreakdown } from '@/domain/finance/types';
import { CategoryLegendItem } from '@/components/molecules/CategoryLegendItem';
import { ChartCard } from '@/components/molecules/ChartCard';
import { renderTooltip } from '@/lib/chart/CustomTooltip';
import { DONUT_PROPS } from '@/lib/chart/chartTheme';
import { useChartFormatters } from '@/lib/chart/useChartFormatters';
import { BRAND } from '@/lib/theme/palette';

export interface CategoryDonutProps {
  /** Expense breakdown for the active period window. */
  breakdown: CategoryBreakdown;
}

/**
 * Expense donut with a centered total and a share legend list.
 * The chart owns an inner ResponsiveContainer so it always fills its column,
 * and the legend is a bounded scrollable region so 10 categories never clip.
 */
export function CategoryDonut({ breakdown }: CategoryDonutProps) {
  const screens = Grid.useBreakpoint();
  const isDesktop = screens.md === true;
  const donutHeight = isDesktop ? 260 : 220;
  const { format: formatBound } = useChartFormatters();
  const total = breakdown.reduce((sum, item) => sum + item.amount, 0);

  return (
    <ChartCard
      title="Where Money Goes"
      subtitle="Expenses by category"
      height={isDesktop ? donutHeight : undefined as unknown as number}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: isDesktop ? 'row' : 'column',
          alignItems: isDesktop ? 'center' : 'stretch',
          gap: 16,
          width: '100%',
        }}
      >
        <div
          role="img"
          aria-label={`Expense breakdown by category, total ${formatBound(total, 0)}`}
          style={{
            position: 'relative',
            width: isDesktop ? 210 : '100%',
            height: donutHeight,
            flexShrink: 0,
          }}
        >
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
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
            }}
          >
            <span style={{ fontSize: 11, color: BRAND.textMuted }}>Total spent</span>
            <span
              style={{
                fontSize: 18,
                fontWeight: 700,
                color: BRAND.ink,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {formatBound(total, 0)}
            </span>
          </div>
        </div>

        <div
          style={{
            flex: 1,
            minWidth: 0,
            width: '100%',
            maxHeight: isDesktop ? donutHeight : 'none',
            overflowY: isDesktop ? 'auto' : 'visible',
            paddingRight: isDesktop ? 4 : 0,
          }}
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
