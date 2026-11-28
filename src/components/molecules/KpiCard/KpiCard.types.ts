/** How the primary metric value is formatted. */
export type KpiValueFormat = 'currency' | 'percent';

export interface KpiCardProps {
  /** Field label, printed in small caps above the figure. */
  title: string;
  /** Primary metric value (currency amount, or signed ratio when format='percent'). */
  value: number;
  format?: KpiValueFormat;
  decimals?: number;
  delta?: number;
  /** Whether an increase represents good news (drives the delta colour). */
  upIsGood?: boolean;
  /**
   * How the delta is worded: a relative change (`percent`) or a difference between
   * two rates (`points`, i.e. percentage points).
   */
  deltaUnit?: 'percent' | 'points';
  /** Names the two months the delta compares, e.g. `Sep vs Aug`. */
  deltaNote?: string;
  /** Optional measure under the value: the ratio this field is a share of, 0-1. */
  measure?: number;
  /** Caption printed under the measure bar. */
  measureLabel?: string;
  /** Foot note printed under the value when there is no measure. */
  footer?: string;
}
