'use client';

import type { TooltipContentProps } from 'recharts';

import { useChartFormatters } from '@/lib/chart/useChartFormatters';

function toNumber(value: unknown): number {
  if (Array.isArray(value)) return Number(value[0] ?? 0);
  return Number(value ?? 0);
}

/**
 * Recharts v3 wants `content` as a render function (its props type carries
 * required fields, so a bare element breaks element-type variance).
 */
export function renderTooltip(props: TooltipContentProps) {
  return <CustomTooltip {...props} />;
}

/**
 * Chart tooltip: the point label in small caps, then one tabular row per series.
 *
 * Styled by class rather than inline objects so the shell matches the card it
 * floats over — same hairline, same radius, same type steps.
 */
export function CustomTooltip({ active, payload, label }: TooltipContentProps) {
  const { tooltipCurrency } = useChartFormatters();
  if (!active || payload.length === 0) return null;

  return (
    <div className="ff-tooltip">
      <p className="ff-tooltip-label">{String(label ?? '')}</p>
      {payload.map((entry) => (
        <div key={`${entry.name}`} className="ff-tooltip-row">
          <span
            aria-hidden="true"
            className="ff-tooltip-dot"
            style={{ background: entry.color ?? 'var(--color-ink-500)' }}
          />
          <span className="ff-tooltip-name">{entry.name}</span>
          <span className="ff-tooltip-value">{tooltipCurrency(toNumber(entry.value))}</span>
        </div>
      ))}
    </div>
  );
}
