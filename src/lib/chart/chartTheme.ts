import type { SVGProps } from 'react';

import { BRAND } from '@/lib/theme/palette';

/**
 * Recharts styling mapped onto the statement tokens, so every plot in the app
 * shares one grid, one tick weight and one pair of series colours.
 */

export const CHART_COLORS = {
  income: BRAND.accent,
  expense: BRAND.danger,
} as const;

/** Hairline grid: horizontal rules only, no dashes, no vertical noise. */
export const GRID_PROPS = {
  stroke: BRAND.border,
  strokeDasharray: '0',
  vertical: false,
} as const;

/** Recharts v3 ticks take SVG-text props, not full CSSProperties. */
export const AXIS_TICK_STYLE: Pick<SVGProps<SVGTextElement>, 'fill' | 'fontSize'> = {
  fill: BRAND.textMuted,
  fontSize: 12,
};

export const AREA_GRADIENT = {
  id: 'finflowBalanceGradient',
  from: 'rgba(15, 107, 87, 0.22)',
  to: 'rgba(15, 107, 87, 0.02)',
} as const;

export const BAR_RADIUS: [number, number, number, number] = [2, 2, 0, 0];

export const DONUT_PROPS = {
  innerRadius: '64%',
  outerRadius: '88%',
  paddingAngle: 1,
  strokeWidth: 0,
} as const;

/** Shared axis props: no axis lines, muted ticks. */
export const AXIS_LINE_PROPS = {
  axisLine: false,
  tickLine: false,
  tick: AXIS_TICK_STYLE,
} as const;

export interface AxisTickProps {
  /** Lets recharts auto-hide colliding labels instead of forcing every tick. */
  interval: 'preserveStartEnd';
  /** Minimum px gap between rendered ticks before recharts thins them. */
  minTickGap: number;
  /** Rotation applied only on tight mobile layouts with many points. */
  angle?: number;
  /** Anchor matching the rotation so angled labels hug their tick. */
  textAnchor?: 'end';
}

/**
 * Shared X-axis tick strategy for the monthly charts.
 * Desktop shows all months (recharts thins only on real overlap); below `md`
 * with more than six points the labels rotate -25° to stay readable.
 */
export function buildAxisTickProps(dataLength: number, isDesktop: boolean): AxisTickProps {
  const angled = !isDesktop && dataLength > 6;
  return {
    interval: 'preserveStartEnd',
    minTickGap: isDesktop ? 8 : 24,
    ...(angled ? { angle: -25 as const, textAnchor: 'end' as const } : {}),
  };
}
