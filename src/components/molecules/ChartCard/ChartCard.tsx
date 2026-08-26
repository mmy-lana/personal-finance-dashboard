'use client';

import { Card } from 'antd';
import type { ReactElement, ReactNode } from 'react';

import { ResponsiveContainer } from 'recharts';

import { BRAND } from '@/lib/theme/palette';

export interface ChartCardProps {
  title: string;
  subtitle?: string;
  /** Right-aligned header controls (filters, toggles). */
  toolbar?: ReactNode;
  /** Pixel height of the chart container slot. */
  height: number;
  /** Accessible name for the chart graphic; defaults to the card title. */
  ariaLabel?: string;
  /** A single recharts chart element rendered inside ResponsiveContainer. */
  children: ReactElement;
}

/** Card shell for charts: branded header, toolbar slot, responsive chart slot. */
export function ChartCard({
  title,
  subtitle,
  toolbar,
  height,
  ariaLabel,
  children,
}: ChartCardProps) {
  return (
    <Card
      variant="outlined"
      title={
        <div>
          <div style={{ fontWeight: 600, color: BRAND.ink }}>{title}</div>
          {subtitle ? (
            <div style={{ fontSize: 13, fontWeight: 400, color: BRAND.text }}>{subtitle}</div>
          ) : null}
        </div>
      }
      extra={toolbar}
      styles={{ body: { paddingTop: 8 } }}
    >
      <div role="img" aria-label={ariaLabel ?? title}>
        <ResponsiveContainer width="100%" height={height}>{children}</ResponsiveContainer>
      </div>
    </Card>
  );
}
