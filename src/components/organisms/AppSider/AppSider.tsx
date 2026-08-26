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
  /** Below `md` the fixed sider is replaced by a Drawer. */
  isMobile: boolean;
  /** Icon-only (80px) vs full (232px) sider state; toggled via the header trigger. */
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
  { key: '/', icon: <DashboardOutlined />, label: 'Dashboard' },
  { key: '/transactions', icon: <TransactionOutlined />, label: 'Transactions' },
  { key: '/budgets', icon: <PieChartOutlined />, label: 'Budgets' },
  { key: '/reports', icon: <LineChartOutlined />, label: 'Reports' },
  { key: '/settings', icon: <SettingOutlined />, label: 'Settings' },
];

interface AppNavMenuProps {
  onSelect?: () => void;
}

function AppNavMenu({ onSelect }: AppNavMenuProps) {
  const pathname = usePathname();

  const items: MenuProps['items'] = NAV_ITEMS.map(({ key, icon, label }) => ({
    key,
    icon,
    label: <Link href={key}>{label}</Link>,
  }));

  return (
    <Menu
      mode="inline"
      items={items}
      selectedKeys={[pathname]}
      onClick={onSelect}
      style={{ borderInlineEnd: 'none', paddingTop: 8 }}
    />
  );
}

/**
 * Application navigation.
 * Desktop/tablet: sticky light `Layout.Sider` (232px, collapsible to 80px).
 * Mobile (< md): left `Drawer` hosting the same menu.
 * Active state derives from the URL via usePathname(); items are next/link
 * so navigation is fully client-side and shareable.
 */
export function AppSider({
  isMobile,
  collapsed,
  mobileOpen,
  onMobileClose,
}: AppSiderProps) {
  if (isMobile) {
    return (
      <Drawer
        placement="left"
        width={260}
        open={mobileOpen}
        onClose={onMobileClose}
        title={<BrandLogo size={30} />}
        styles={{ body: { padding: 0 } }}
      >
        <AppNavMenu onSelect={onMobileClose} />
      </Drawer>
    );
  }

  return (
    <Layout.Sider
      theme="light"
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
        borderInlineEnd: '1px solid rgba(226, 232, 240, 0.9)',
      }}
    >
      <AppNavMenu />
    </Layout.Sider>
  );
}
