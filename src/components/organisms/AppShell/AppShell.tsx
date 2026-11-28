'use client';

import { Grid, Layout } from 'antd';
import { useState } from 'react';
import type { ReactNode } from 'react';

import { AppHeader } from '@/components/organisms/AppHeader';
import { AppSider } from '@/components/organisms/AppSider';

const { Content } = Layout;

export interface AppShellProps {
  /** Page-level content rendered in the main content region. */
  children: ReactNode;
}

/**
 * Viewport-driven chrome, expressed as CSS so it is in effect at first paint:
 * the rail is server-rendered (its width is reserved before hydration, so the
 * content never jumps) and below `md` it is hidden by media query instead of being
 * unmounted post-hydration.
 */
const RESPONSIVE_STYLES = `
@media (max-width: 1023.98px) {
  .ant-layout-has-sider > .ant-layout-sider { display: none !important; }
}
`;

/**
 * Responsive application frame.
 * ≥ lg: ink rail (expanded, or icon-only via the header trigger) + light header.
 * < lg: the rail is hidden and the header's menu button opens it as a drawer, so a
 * tablet keeps its full width for the figures instead of giving 232px to nav.
 * Mounted once by the route-group layout, so rail state survives navigation.
 */
export function AppShell({ children }: AppShellProps) {
  const screens = Grid.useBreakpoint();
  // SSR-safe default: treat "not yet measured" as desktop so the server HTML
  // renders the rail and reserves its width.
  const isMobile = screens.lg === false;

  // Expanded on desktop by default; a manual toggle is remembered per session.
  const [collapsedOverride, setCollapsedOverride] = useState<boolean | null>(null);
  const railCollapsed = collapsedOverride !== null ? collapsedOverride : isMobile;
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <Layout hasSider style={{ minHeight: '100vh' }}>
      <style>{RESPONSIVE_STYLES}</style>
      <a className="ff-skip" href="#main-content">
        Skip to content
      </a>
      {/* Fixed rail: server-rendered at every viewport; CSS above hides it below lg. */}
      <AppSider
        isMobile={false}
        collapsed={railCollapsed}
        mobileOpen={false}
        onMobileClose={() => setMobileNavOpen(false)}
      />
      {/* Mobile navigation drawer (closed until the header button opens it). */}
      <AppSider
        isMobile
        collapsed={railCollapsed}
        mobileOpen={mobileNavOpen}
        onMobileClose={() => setMobileNavOpen(false)}
      />
      <Layout style={{ minWidth: 0 }}>
        <AppHeader
          isMobile={isMobile}
          railCollapsed={railCollapsed}
          onToggleRail={() => setCollapsedOverride(!railCollapsed)}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />
        {/* antd's Content *is* the `main` landmark, so the skip link targets it. */}
        <Content id="main-content" tabIndex={-1}>
          <div className="ff-content">{children}</div>
        </Content>
      </Layout>
    </Layout>
  );
}
