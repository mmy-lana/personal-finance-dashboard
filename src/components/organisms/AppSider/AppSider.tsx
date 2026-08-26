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

/** Primary navigation entries. Only `/` exists today; the rest are reserved. */
const NAV_ITEMS: MenuProps['items'] = [
  { key: 'dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
  { key: 'transactions', icon: <TransactionOutlined />, label: 'Transactions' },
  { key: 'budgets', icon: <PieChartOutlined />, label: 'Budgets' },
  { key: 'reports', icon: <LineChartOutlined />, label: 'Reports' },
  { key: 'settings', icon: <SettingOutlined />, label: 'Settings' },
];

interface AppNavMenuProps {
  onSelect?: () => void;
}

function AppNavMenu({ onSelect }: AppNavMenuProps) {
  return (
    <Menu
      mode="inline"
      items={NAV_ITEMS}
      selectedKeys={['dashboard']}
      onSelect={onSelect}
      style={{ borderInlineEnd: 'none', paddingTop: 8 }}
    />
  );
}

/**
 * Application navigation.
 * Desktop/tablet: sticky light `Layout.Sider` (232px, collapsible to 80px).
 * Mobile (< md): left `Drawer` hosting the same menu.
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
        overflow: 'auto',
        borderInlineEnd: '1px solid rgba(226, 232, 240, 0.9)',
      }}
    >
      <AppNavMenu />
    </Layout.Sider>
  );
}
