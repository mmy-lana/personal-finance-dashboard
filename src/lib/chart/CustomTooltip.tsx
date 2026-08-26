'use client';

import type { TooltipContentProps } from 'recharts';

import { useChartFormatters } from '@/lib/chart/useChartFormatters';
import { BRAND } from '@/lib/theme/palette';

const shellStyle: React.CSSProperties = {
  background: BRAND.surface,
  border: `1px solid ${BRAND.border}`,
  borderRadius: 10,
  boxShadow: '0 6px 24px rgba(15, 23, 42, 0.08)',
  padding: '10px 14px',
  minWidth: 150,
};

const labelStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 600,
  color: BRAND.ink,
  marginBottom: 6,
};

const rowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  fontSize: 12.5,
  color: BRAND.inkSoft,
  lineHeight: 1.9,
};

const dotStyle = (color: string): React.CSSProperties => ({
  width: 8,
  height: 8,
  borderRadius: 4,
  background: color,
  flexShrink: 0,
});

const nameStyle: React.CSSProperties = { flex: 1, paddingRight: 12 };

const valueStyle: React.CSSProperties = {
  fontWeight: 600,
  color: BRAND.ink,
  fontVariantNumeric: 'tabular-nums',
};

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
 * Branded recharts tooltip shell: month/label header, color-dot rows and
 * tabular currency values. Renders nothing while inactive.
 */
export function CustomTooltip({
  active,
  payload,
  label,
}: TooltipContentProps) {
  const { tooltipCurrency } = useChartFormatters();
  if (!active || payload.length === 0) return null;

  return (
    <div style={shellStyle}>
      <div style={labelStyle}>{String(label ?? '')}</div>
      {payload.map((entry) => (
        <div key={`${entry.name}`} style={rowStyle}>
          <span aria-hidden="true" style={dotStyle(entry.color ?? BRAND.textMuted)} />
          <span style={nameStyle}>{entry.name}</span>
          <span style={valueStyle}>{tooltipCurrency(toNumber(entry.value))}</span>
        </div>
      ))}
    </div>
  );
}
