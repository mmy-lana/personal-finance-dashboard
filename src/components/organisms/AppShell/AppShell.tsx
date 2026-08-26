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

/** Content column: capped at 1440px and centered on ultra-wide screens. */
const contentStyle: CSSProperties = {
  maxWidth: 1440,
  width: '100%',
  margin: '0 auto',
  padding: 24,
};

/**
 * Responsive application frame.
 * ≥ lg: expanded sider + header trigger. md–lg: icon-only sider by default.
 * < md: sider hidden, hamburger opens a Drawer; header stays compact.
 * Mounted once by the route-group layout; page actions arrive via context.
 */
export function AppShell({ children }: AppShellProps) {
  const screens = Grid.useBreakpoint();
  const isDesktop = screens.lg === true;
  const isMobile = screens.md !== true;
  const { actions } = useHeaderActionsContext();

  // Derived collapse state: tablet defaults to the icon-only rail, desktop
  // starts expanded. The user's manual toggle wins until a breakpoint change.
  const [collapsedOverride, setCollapsedOverride] = useState<boolean | null>(null);
  const navCollapsed = collapsedOverride ?? !isDesktop;
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <Layout style={shellStyle}>
      <AppSider
        isMobile={isMobile}
        collapsed={navCollapsed}
        mobileOpen={mobileNavOpen}
        onMobileClose={() => setMobileNavOpen(false)}
      />
      <Layout>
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
