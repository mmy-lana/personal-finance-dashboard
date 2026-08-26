'use client';

import { Grid } from 'antd';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { ChartCard } from '@/components/molecules/ChartCard';
import { renderTooltip } from '@/lib/chart/CustomTooltip';
import {
  AXIS_LINE_PROPS,
  BAR_RADIUS,
  CHART_COLORS,
  GRID_PROPS,
  buildAxisTickProps,
} from '@/lib/chart/chartTheme';
import { useChartFormatters } from '@/lib/chart/useChartFormatters';
import { BRAND } from '@/lib/theme/palette';
import type { IncomeExpenseChartProps } from './IncomeExpenseChart.types';

const CURSOR_STYLE = { fill: 'rgba(15, 23, 42, 0.04)' } as const;

/** Grouped monthly bars: income (teal) vs expense (red), branded tooltips. */
export function IncomeExpenseChart({ summaries }: IncomeExpenseChartProps) {
  const screens = Grid.useBreakpoint();
  const isDesktop = screens.md === true;
  const height = isDesktop ? 320 : 240;
  const { axisCurrency } = useChartFormatters();

  return (
    <ChartCard
      title="Income vs Expense"
      subtitle="Monthly cash flow"
      ariaLabel="Grouped bar chart comparing monthly income and expense"
      height={height}
    >
      <ResponsiveContainer width="100%" height={height}>
        <BarChart
          data={summaries}
          margin={{ top: 8, right: 8, left: 0, bottom: isDesktop || summaries.length <= 6 ? 0 : 20 }}
        >
          <CartesianGrid {...GRID_PROPS} />
          <XAxis
            dataKey="label"
            {...AXIS_LINE_PROPS}
            {...buildAxisTickProps(summaries.length, isDesktop)}
          />
          <YAxis {...AXIS_LINE_PROPS} width={52} tickFormatter={(value) => axisCurrency(Number(value))} />
          <Tooltip content={renderTooltip} cursor={CURSOR_STYLE} />
          <Legend wrapperStyle={{ fontSize: 12, color: BRAND.text }} iconType="circle" />
          <Bar dataKey="income" name="Income" fill={CHART_COLORS.income} radius={BAR_RADIUS} maxBarSize={28} />
          <Bar dataKey="expense" name="Expense" fill={CHART_COLORS.expense} radius={BAR_RADIUS} maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
