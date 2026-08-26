'use client';

import { Grid } from 'antd';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import type { BalancePoint } from '@/domain/finance/types';
import { ChartCard } from '@/components/molecules/ChartCard';
import { renderTooltip } from '@/lib/chart/CustomTooltip';
import { AXIS_LINE_PROPS, GRID_PROPS, buildAxisTickProps } from '@/lib/chart/chartTheme';
import { useChartFormatters } from '@/lib/chart/useChartFormatters';
import { BRAND } from '@/lib/theme/palette';

export interface BalanceTrendChartProps {
  points: BalancePoint[];
}

/** Cumulative balance area chart with a soft brand-blue gradient fill. */
export function BalanceTrendChart({ points }: BalanceTrendChartProps) {
  const screens = Grid.useBreakpoint();
  const isDesktop = screens.md === true;
  const height = isDesktop ? 280 : 240;
  const { axisCurrency } = useChartFormatters();

  return (
    <ChartCard
      title="Balance Trend"
      subtitle="Cumulative balance by month"
      ariaLabel="Area chart of cumulative balance by month"
      height={height}
    >
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart
          data={points}
          margin={{ top: 8, right: 8, left: 0, bottom: isDesktop || points.length <= 6 ? 0 : 20 }}
        >
          <defs>
            <linearGradient id={AREA_GRADIENT_ID} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={BRAND.primary} stopOpacity={0.28} />
              <stop offset="100%" stopColor={BRAND.primary} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid {...GRID_PROPS} />
          <XAxis
            dataKey="label"
            {...AXIS_LINE_PROPS}
            {...buildAxisTickProps(points.length, isDesktop)}
          />
          <YAxis
            {...AXIS_LINE_PROPS}
            width={56}
            domain={['auto', 'auto']}
            tickFormatter={(value) => axisCurrency(Number(value))}
          />
          <Tooltip content={renderTooltip} cursor={{ stroke: BRAND.border }} />
          <Area
            type="monotone"
            dataKey="balance"
            name="Balance"
            stroke={BRAND.primary}
            strokeWidth={2.5}
            fill={`url(#${AREA_GRADIENT_ID})`}
            activeDot={{ r: 5 }}
            animationDuration={700}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

const AREA_GRADIENT_ID = 'finflowBalanceGradient';
