'use client';

import { Grid, Layout } from 'antd';
import { useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';

import { AppHeader } from '@/components/organisms/AppHeader';
import { AppSider } from '@/components/organisms/AppSider';
import { useHeaderActionsContext } from '@/state/ui/HeaderActionsContext';

const { Content } = Layout;

export interface AppShellProps {
  /** Page-level content rendered in the main content region. */
  children: ReactNode;
}

const shellStyle: CSSProperties = { minHeight: '100vh' };

/**
 * Responsive application frame.
 * ≥ lg: expanded sider + header trigger. md–lg: icon-only sider by default.
 * < md: sider hidden, hamburger opens a Drawer; header stays compact.
 * Mounted once by the route-group layout; page actions arrive via context.
 */
export function AppShell({ children }: AppShellProps) {
  const screens = Grid.useBreakpoint();
  const isMobile = screens.md !== true;
  const { actions } = useHeaderActionsContext();

  const contentStyle: CSSProperties = {
    maxWidth: 1440,
    width: '100%',
    margin: '0 auto',
    padding: isMobile ? '16px 12px' : 24,
  };

  // Default to expanded (false) on desktop; preserve user manual toggle if set.
  const [collapsedOverride, setCollapsedOverride] = useState<boolean | null>(null);
  const navCollapsed = collapsedOverride !== null ? collapsedOverride : isMobile;
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <Layout hasSider style={shellStyle}>
      <AppSider
        isMobile={isMobile}
        collapsed={navCollapsed}
        mobileOpen={mobileNavOpen}
        onMobileClose={() => setMobileNavOpen(false)}
      />
      <Layout style={{ minWidth: 0 }}>
        <AppHeader
          isMobile={isMobile}
          navCollapsed={navCollapsed}
          onToggleNav={() => setCollapsedOverride(!navCollapsed)}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          actionsSlot={actions}
        />
        <Content>
          <div style={contentStyle}>{children}</div>
        </Content>
      </Layout>
    </Layout>
  );
}
