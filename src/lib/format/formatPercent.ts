/** Formats a 0..1 ratio as a percentage string, e.g. 0.234 → '23.4%'. */
export function formatPercent(ratio: number, decimals = 1): string {
  return `${(ratio * 100).toFixed(decimals)}%`;
}
