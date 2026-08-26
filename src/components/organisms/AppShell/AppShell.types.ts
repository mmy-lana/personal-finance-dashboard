import type { ReactNode } from 'react';

export interface AppShellProps {
  /** Page-level content rendered in the main content region. */
  children: ReactNode;
  /** Controls injected into the header (e.g., period selector). */
  actionsSlot?: ReactNode;
}
