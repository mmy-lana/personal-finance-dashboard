'use client';

import { Grid } from 'antd';
import { Cell, Pie, PieChart, Tooltip } from 'recharts';

import type { CategoryBreakdown } from '@/domain/finance/types';
import { CategoryLegendItem } from '@/components/molecules/CategoryLegendItem';
import { ChartCard } from '@/components/molecules/ChartCard';
import { renderTooltip } from '@/lib/chart/CustomTooltip';
import { formatCurrency } from '@/lib/format/formatCurrency';
import { BRAND } from '@/lib/theme/palette';

export interface CategoryDonutProps {
  /** Expense breakdown for the active period window. */
  breakdown: CategoryBreakdown;
}

/** Expense donut with a centered total and a share legend list. */
export function CategoryDonut({ breakdown }: CategoryDonutProps) {
  const screens = Grid.useBreakpoint();
  const total = breakdown.reduce((sum, item) => sum + item.amount, 0);
  const height = screens.md === true ? 300 : 240;

  return (
    <ChartCard title="Where Money Goes" subtitle="Expenses by category" height={height}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <div
          role="img"
          aria-label={`Expense breakdown by category, total ${formatCurrency(total, 0)}`}
          style={{ position: 'relative', flex: '1 1 220px', minWidth: 220 }}
        >
          <PieChart>
            <Pie
              data={breakdown}
              dataKey="amount"
              nameKey="category"
              innerRadius="62%"
              outerRadius="90%"
              paddingAngle={2}
              strokeWidth={0}
            >
              {breakdown.map((item) => (
                <Cell key={item.category} fill={item.color} />
              ))}
            </Pie>
            <Tooltip content={renderTooltip} />
          </PieChart>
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
            <span style={{ fontSize: 12, color: BRAND.textMuted }}>Total spent</span>
            <span
              style={{
                fontSize: 20,
                fontWeight: 700,
                color: BRAND.ink,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {formatCurrency(total, 0)}
            </span>
          </div>
        </div>

        <div style={{ flex: '1 1 200px', minWidth: 200 }}>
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
