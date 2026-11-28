'use client';

import {
  DashboardOutlined,
  LineChartOutlined,
  PieChartOutlined,
  SettingOutlined,
  TransactionOutlined,
} from '@ant-design/icons';
import { Drawer, Layout, Menu } from 'antd';
import type { MenuProps } from 'antd';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactElement } from 'react';

import { BrandLogo } from '@/components/atoms/BrandLogo';

export interface AppSiderProps {
  /** Below `md` the fixed rail is replaced by a Drawer. */
  isMobile: boolean;
  /** Icon-only (80px) vs full (232px) rail state; toggled from the header. */
  collapsed: boolean;
  /** Open state of the mobile Drawer variant. */
  mobileOpen: boolean;
  onMobileClose: () => void;
}

interface NavItem {
  /** Route path; doubles as the antd Menu selection key. */
  key: string;
  icon: ReactElement;
  label: string;
}

/** Primary navigation. Keys are real App Router routes in the (app) group. */
const NAV_ITEMS: readonly NavItem[] = [
  { key: '/', icon: <DashboardOutlined />, label: 'Overview' },
  { key: '/transactions', icon: <TransactionOutlined />, label: 'Ledger' },
  { key: '/budgets', icon: <PieChartOutlined />, label: 'Budgets' },
  { key: '/reports', icon: <LineChartOutlined />, label: 'Reports' },
  { key: '/settings', icon: <SettingOutlined />, label: 'Settings' },
];

interface AppNavMenuProps {
  onSelect?: () => void;
  /** Hides the footer when the rail is collapsed to icons. */
  showFooter?: boolean;
}

function AppNavMenu({ onSelect, showFooter = true }: AppNavMenuProps) {
  const pathname = usePathname();

  const items: MenuProps['items'] = NAV_ITEMS.map(({ key, icon, label }) => ({
    key,
    icon,
    label: <Link href={key}>{label}</Link>,
  }));

  return (
    <>
      <Menu
        theme="dark"
        mode="inline"
        items={items}
        selectedKeys={[pathname]}
        onClick={onSelect}
        style={{ borderInlineEnd: 'none', background: 'transparent', paddingTop: 8 }}
      />
      {showFooter ? (
        <div className="ff-rail-footer">
          <strong>Local ledger</strong>
          <span>Transactions stay in this browser.</span>
        </div>
      ) : null}
    </>
  );
}

/**
 * Application navigation.
 * ≥ md: sticky ink rail, 232px, collapsible to 80px.
 * < md: left drawer hosting the same menu.
 * Active state derives from the URL; items are `next/link`, so navigation is
 * client-side and every route stays shareable.
 */
export function AppSider({ isMobile, collapsed, mobileOpen, onMobileClose }: AppSiderProps) {
  if (isMobile) {
    return (
      <Drawer
        placement="left"
        width={272}
        open={mobileOpen}
        onClose={onMobileClose}
        title={<BrandLogo />}
        styles={{ body: { padding: 0 } }}
      >
        <AppNavMenu onSelect={onMobileClose} />
      </Drawer>
    );
  }

  return (
    <Layout.Sider
      className="ff-rail"
      theme="dark"
      width={232}
      collapsedWidth={80}
      collapsed={collapsed}
      style={{
        position: 'sticky',
        top: 0,
        height: '100vh',
        alignSelf: 'flex-start',
        overflowY: 'auto',
        overflowX: 'hidden',
      }}
    >
      <BrandLogo withWordmark={!collapsed} />
      <AppNavMenu showFooter={!collapsed} />
    </Layout.Sider>
  );
}
