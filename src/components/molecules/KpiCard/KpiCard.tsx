'use client';

import { Card, Statistic } from 'antd';
import type { ReactNode } from 'react';

import { DeltaTag } from '@/components/atoms/DeltaTag';
import { BRAND } from '@/lib/theme/palette';
import type { KpiCardProps } from './KpiCard.types';

const chipStyle = (accent: string): React.CSSProperties => ({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 40,
  height: 40,
  borderRadius: 12,
  background: `${accent}1A`,
  color: accent,
  fontSize: 18,
});

/** KPI tile: label + icon chip, big Statistic value, semantic DeltaTag, optional footer. */
export function KpiCard({
  title,
  value,
  format = 'currency',
  decimals = 2,
  icon,
  accent,
  delta,
  upIsGood = true,
  footer,
}: KpiCardProps) {
  return (
    <Card variant="outlined" styles={{ body: { padding: 24, height: '100%' } }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <span style={{ fontSize: 13, fontWeight: 500, color: BRAND.text }}>{title}</span>
        <span aria-hidden="true" style={chipStyle(accent)}>
          {icon}
        </span>
      </div>

      <Statistic
        value={format === 'percent' ? Math.round(value * 1000) / 10 : value}
        precision={format === 'percent' ? 1 : decimals}
        prefix={format === 'percent' ? undefined : '$'}
        suffix={format === 'percent' ? '%' : undefined}
        valueStyle={{ fontWeight: 700, color: BRAND.ink }}
      />

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
        {delta !== undefined ? (
          <>
            <DeltaTag delta={delta} upIsGood={upIsGood} />
            <span style={{ fontSize: 12, color: BRAND.textMuted }}>vs prior month</span>
          </>
        ) : null}
      </div>

      {footer ? <div style={{ marginTop: 12 }}>{footer}</div> : null}
    </Card>
  );
}
