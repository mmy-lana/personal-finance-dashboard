import type { ReactNode } from 'react';

/** How the primary metric value is formatted. */
export type KpiValueFormat = 'currency' | 'percent';

export interface KpiCardProps {
  title: string;
  /** Primary metric value (currency amount, or 0..1 ratio when format='percent'). */
  value: number;
  format?: KpiValueFormat;
  decimals?: number;
  icon: ReactNode;
  /** Hex accent color driving the icon chip. */
  accent: string;
  delta?: number;
  /** Whether an increase represents good news (drives DeltaTag color). */
  upIsGood?: boolean;
  /** Optional strip under the value (e.g., savings-rate progress ring). */
  footer?: ReactNode;
}
