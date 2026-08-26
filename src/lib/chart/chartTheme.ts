import type { SVGProps } from 'react';

import { BRAND } from '@/lib/theme/palette';

/**
 * Recharts styling mapped onto the FinFlow brand tokens.
 * Keeps every organism's chart markup visually consistent.
 */

export const CHART_COLORS = {
  income: BRAND.accent,
  expense: BRAND.danger,
} as const;

export const GRID_PROPS = {
  stroke: '#EEF2F7',
  strokeDasharray: '3 6',
  vertical: false,
} as const;

/** Recharts v3 ticks take SVG-text props, not full CSSProperties. */
export const AXIS_TICK_STYLE: Pick<SVGProps<SVGTextElement>, 'fill' | 'fontSize'> = {
  fill: BRAND.textMuted,
  fontSize: 12,
};

export const AREA_GRADIENT = {
  id: 'finflowBalanceGradient',
  from: 'rgba(11, 95, 255, 0.28)',
  to: 'rgba(11, 95, 255, 0.02)',
} as const;

export const BAR_RADIUS: [number, number, number, number] = [6, 6, 0, 0];

export const DONUT_PROPS = {
  innerRadius: '62%',
  outerRadius: '90%',
  paddingAngle: 2,
  strokeWidth: 0,
} as const;

/** Shared axis props: no axis lines, muted ticks. */
export const AXIS_LINE_PROPS = {
  axisLine: false,
  tickLine: false,
  tick: AXIS_TICK_STYLE,
} as const;
