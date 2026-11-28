'use client';

import { Card } from 'antd';
import type { ReactNode } from 'react';

export interface DocumentCardProps {
  /** Card heading, printed as the section's `h2`. */
  title: string;
  /** One quiet line under the title describing the same block. */
  subtitle?: string;
  /** Right-aligned header content (counts, month labels, toolbars). */
  extra?: ReactNode;
  /** Sets the body's top padding when the content brings its own lead-in. */
  bodyPaddingTop?: number;
  children: ReactNode;
}

/**
 * The one card chrome in the app: a white sheet with a hairline border, square-ish
 * corners, a serif `h2`, and 20px inner padding on every side.
 *
 * Every panel goes through this component instead of styling `antd`'s `Card` from
 * a stylesheet: the head/body padding then lives in props that antd applies
 * inline, so no cascade fight decides how a card looks.
 */
export function DocumentCard({
  title,
  subtitle,
  extra,
  bodyPaddingTop = 16,
  children,
}: DocumentCardProps) {
  return (
    <Card
      variant="outlined"
      title={
        <>
          <h2 className="ff-section-title">{title}</h2>
          {subtitle ? <span className="ff-card-subtitle">{subtitle}</span> : null}
        </>
      }
      extra={extra}
      styles={{
        header: { padding: '16px 20px' },
        body: { padding: '16px 20px', paddingTop: bodyPaddingTop },
      }}
    >
      {children}
    </Card>
  );
}
