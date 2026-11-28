'use client';

import type { ReactElement, ReactNode } from 'react';

import { DocumentCard } from '@/components/molecules/DocumentCard';

export interface ChartCardProps {
  title: string;
  subtitle?: string;
  /** Right-aligned header controls (toggles, filters). */
  toolbar?: ReactNode;
  /** Fixed plot height in px; omit when the chart manages its own height. */
  height?: number;
  /** Accessible name for the chart graphic; defaults to the card title. */
  ariaLabel?: string;
  /** A single recharts chart element rendered inside ResponsiveContainer. */
  children: ReactElement;
}

/**
 * Card shell for a chart: the shared document chrome, the plot area, and an
 * accessible name on the graphic so a screen reader announces what is drawn
 * rather than reading out the axis ticks.
 */
export function ChartCard({ title, subtitle, toolbar, height, ariaLabel, children }: ChartCardProps) {
  return (
    <DocumentCard title={title} subtitle={subtitle} extra={toolbar}>
      <div
        role="img"
        aria-label={ariaLabel ?? title}
        style={{ width: '100%', ...(height === undefined ? null : { height }) }}
      >
        {children}
      </div>
    </DocumentCard>
  );
}
