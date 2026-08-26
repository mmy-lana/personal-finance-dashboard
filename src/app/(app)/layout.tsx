import type { ReactNode } from 'react';

import { AppShell } from '@/components/organisms/AppShell';
import { FinanceProvider } from '@/state/finance/FinanceContext';
import { HeaderActionsProvider } from '@/state/ui/HeaderActionsContext';

export interface AppLayoutProps {
  children: ReactNode;
}

/**
 * Shared shell for every authenticated route: mounts the finance store and
 * header-actions context exactly once, so sider collapse, mobile-drawer state
 * and persisted data survive navigation.
 */
export default function AppLayout({ children }: AppLayoutProps) {
  return (
    <HeaderActionsProvider>
      <FinanceProvider>
        <AppShell>{children}</AppShell>
      </FinanceProvider>
    </HeaderActionsProvider>
  );
}
