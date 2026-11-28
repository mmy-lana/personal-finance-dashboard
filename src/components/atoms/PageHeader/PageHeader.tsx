'use client';

import type { ReactNode } from 'react';

import { useHeaderActionsContext } from '@/state/ui/HeaderActionsContext';

export interface PageHeaderProps {
  /** Small caps line above the title: where the reader is in the document. */
  eyebrow: string;
  /** The one visible h1 of the route. */
  title: string;
  /** One sentence of context — the period the figures cover, what the page is for. */
  meta?: string;
  /** Extra controls rendered after the page's own header actions. */
  children?: ReactNode;
}

/**
 * The header every route opens with: eyebrow, visible `h1`, one meta line, and the
 * page's own controls on the right.
 *
 * Page-scoped controls (period, month, date range) live here rather than in the
 * application bar: the bar belongs to the app, the filters belong to the page they
 * change, and putting them side by side with its title is what makes that legible.
 */
export function PageHeader({ eyebrow, title, meta, children }: PageHeaderProps) {
  const { actions } = useHeaderActionsContext();
  const hasActions = actions !== null || children !== undefined;

  return (
    <header className="ff-page-header">
      <div className="ff-page-header-text">
        <p className="ff-eyebrow">{eyebrow}</p>
        <h1 className="ff-page-title">{title}</h1>
        {meta ? <p className="ff-page-meta">{meta}</p> : null}
      </div>
      {hasActions ? (
        <div className="ff-page-actions">
          {actions}
          {children}
        </div>
      ) : null}
    </header>
  );
}
