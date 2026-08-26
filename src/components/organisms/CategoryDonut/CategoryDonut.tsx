'use client';

import { Grid } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

import type { CategoryBreakdown } from '@/domain/finance/types';
import { CategoryLegendItem } from '@/components/molecules/CategoryLegendItem';
import { ChartCard } from '@/components/molecules/ChartCard';
import { renderTooltip } from '@/lib/chart/CustomTooltip';
import { DONUT_PROPS } from '@/lib/chart/chartTheme';
import { useChartFormatters } from '@/lib/chart/useChartFormatters';
import { BRAND } from '@/lib/theme/palette';

export interface CategoryDonutProps {
  /** Expense breakdown for the active period window. */
  breakdown: CategoryBreakdown;
}

/** Gap between the donut column and the legend column. */
const COLUMN_GAP = 8;

/**
 * Expense donut with a centered total and a share legend list.
 * The chart owns an inner ResponsiveContainer so it always fills its column,
 * and the legend is a bounded scrollable region so 10 categories never clip.
 */
export function CategoryDonut({ breakdown }: CategoryDonutProps) {
  const screens = Grid.useBreakpoint();
  const isDesktop = screens.md === true;
  const donutHeight = isDesktop ? 280 : 240;
  const { format: formatBound } = useChartFormatters();
  const total = breakdown.reduce((sum, item) => sum + item.amount, 0);

  // On mobile the legend stacks below the donut at natural height; measure it
  // so the card grows to fit instead of clipping (pre-mount uses a fallback).
  const legendRef = useRef<HTMLDivElement | null>(null);
  const [legendHeight, setLegendHeight] = useState(320);

  useEffect(() => {
    const element = legendRef.current;
    if (!element || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) setLegendHeight(entry.contentRect.height);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const cardChartHeight = isDesktop
    ? donutHeight
    : Math.ceil(donutHeight + COLUMN_GAP + Math.max(legendHeight, donutHeight));

  return (
    <ChartCard title="Where Money Goes" subtitle="Expenses by category" height={cardChartHeight}>
      <div
        style={{
          display: 'flex',
          flexDirection: isDesktop ? 'row' : 'column',
          alignItems: isDesktop ? 'center' : 'stretch',
          gap: COLUMN_GAP,
        }}
      >
        <div
          role="img"
          aria-label={`Expense breakdown by category, total ${formatBound(total, 0)}`}
          style={{
            position: 'relative',
            width: '100%',
            height: donutHeight,
            flex: '1 1 240px',
            minWidth: 240,
          }}
        >
          <ResponsiveContainer width="100%" height={donutHeight}>
            <PieChart>
              <Pie data={breakdown} dataKey="amount" nameKey="category" {...DONUT_PROPS}>
                {breakdown.map((item) => (
                  <Cell key={item.category} fill={item.color} />
                ))}
              </Pie>
              <Tooltip content={renderTooltip} />
            </PieChart>
          </ResponsiveContainer>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
            }}
          >
            <span style={{ fontSize: 12, color: BRAND.textMuted }}>Total spent</span>
            <span
              style={{
                fontSize: 20,
                fontWeight: 700,
                color: BRAND.ink,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {formatBound(total, 0)}
            </span>
          </div>
        </div>

        <div
          ref={legendRef}
          style={{
            flex: '1 1 200px',
            minWidth: 200,
            maxHeight: isDesktop ? donutHeight : 'none',
            overflowY: isDesktop ? 'auto' : 'visible',
            paddingRight: 4,
          }}
        >
          {breakdown.map((item) => (
            <CategoryLegendItem
              key={item.category}
              color={item.color}
              label={item.category}
              amount={item.amount}
              share={item.share}
            />
          ))}
        </div>
      </div>
    </ChartCard>
  );
}
