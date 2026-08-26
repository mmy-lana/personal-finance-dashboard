/**
 * Domain-facing accessor for the finance category color map.
 * Single source of truth lives in `@/lib/theme/palette` (cross-cutting infra).
 */
import { CATEGORY_COLORS } from '@/lib/theme/palette';

export { CATEGORY_COLORS };

/** Used when a category has no mapped color (defensive fallback). */
export const FALLBACK_CATEGORY_COLOR = '#94A3B8';

export function getCategoryColor(category: string): string {
  return CATEGORY_COLORS[category] ?? FALLBACK_CATEGORY_COLOR;
}
