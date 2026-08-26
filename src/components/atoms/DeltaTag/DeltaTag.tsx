'use client';

import { ArrowDownOutlined, MinusOutlined, ArrowUpOutlined } from '@ant-design/icons';
import { Tag } from 'antd';

import { BRAND } from '@/lib/theme/palette';

export interface DeltaTagProps {
  /** Signed ratio, e.g. 0.124 → '+12.4%'. */
  delta: number;
  /** Semantics: does an increase represent good news? Defaults to true. */
  upIsGood?: boolean;
}

const FLAT_EPSILON = 0.0005;

/** Up/down percentage tag whose color follows the *meaning*, not the sign. */
export function DeltaTag({ delta, upIsGood = true }: DeltaTagProps) {
  const direction =
    Math.abs(delta) < FLAT_EPSILON ? 'flat' : delta > 0 ? 'up' : 'down';
  const isImprovement =
    direction === 'flat' ? true : (direction === 'up') === upIsGood;

  const color = direction === 'flat' ? BRAND.textMuted : isImprovement ? BRAND.accent : BRAND.danger;
  const icon =
    direction === 'flat' ? (
      <MinusOutlined />
    ) : direction === 'up' ? (
      <ArrowUpOutlined />
    ) : (
      <ArrowDownOutlined />
    );

  const label =
    direction === 'flat'
      ? '0.0%'
      : `${delta > 0 ? '+' : ''}${(delta * 100).toFixed(1)}%`;

  return (
    <Tag
      color={direction === 'flat' ? undefined : color}
      icon={icon}
      style={{
        marginInlineEnd: 0,
        fontWeight: 600,
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {label}
    </Tag>
  );
}
