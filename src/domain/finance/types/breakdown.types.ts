import type { TxnType } from './transaction.types';

export interface CategoryBreakdownItem {
  category: string;
  amount: number;
  /** amount / total, 0..1 */
  share: number;
  type: TxnType;
  /** Hex color from the category palette. */
  color: string;
}

export type CategoryBreakdown = CategoryBreakdownItem[];
