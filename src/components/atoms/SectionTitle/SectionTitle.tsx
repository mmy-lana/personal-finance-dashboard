'use client';

import { Typography } from 'antd';
import type { ReactNode } from 'react';

import { BRAND } from '@/lib/theme/palette';

export interface SectionTitleProps {
  title: string;
  subtitle?: string;
  /** Right-aligned action area. */
  extra?: ReactNode;
}

/** Section heading row: title + optional subtitle on the left, actions right. */
export function SectionTitle({ title, subtitle, extra }: SectionTitleProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: 16,
        marginBottom: 16,
      }}
    >
      <div>
        <Typography.Title level={4} style={{ margin: 0, color: BRAND.ink }}>
          {title}
        </Typography.Title>
        {subtitle ? (
          <Typography.Text style={{ fontSize: 13, color: BRAND.text }}>
            {subtitle}
          </Typography.Text>
        ) : null}
      </div>
      {extra}
    </div>
  );
}
