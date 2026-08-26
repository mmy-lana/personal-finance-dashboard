'use client';

import { Grid, Layout } from 'antd';
import { useState } from 'react';
import type { CSSProperties } from 'react';

import { AppHeader } from '@/components/organisms/AppHeader';
import { AppSider } from '@/components/organisms/AppSider';
import type { AppShellProps } from './AppShell.types';

const { Content } = Layout;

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
 */
export function AppShell({ children, actionsSlot }: AppShellProps) {
  const screens = Grid.useBreakpoint();
  const isDesktop = screens.lg === true;
  const isMobile = screens.md !== true;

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
          actionsSlot={actionsSlot}
        />
        <Content>
          <div style={contentStyle}>{children}</div>
        </Content>
      </Layout>
    </Layout>
  );
}
