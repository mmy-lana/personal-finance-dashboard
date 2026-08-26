'use client';

import {
  BellOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  MenuOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Avatar, Badge, Button, Layout, Space, Tooltip } from 'antd';
import type { ReactNode } from 'react';

import { BrandLogo } from '@/components/atoms/BrandLogo';
import { USER_PROFILE } from '@/lib/profile';
import { BRAND } from '@/lib/theme';

export interface AppHeaderProps {
  /** Below `md`: hamburger opens the mobile nav Drawer. */
  isMobile: boolean;
  /** Current icon-only state of the desktop sider. */
  navCollapsed: boolean;
  onToggleNav: () => void;
  onOpenMobileNav: () => void;
  /** Slot for page-level controls (period selector), rendered before the account area. */
  actionsSlot?: ReactNode;
}

const headerStyle: React.CSSProperties = {
  position: 'sticky',
  top: 0,
  zIndex: 100,
  display: 'flex',
  alignItems: 'center',
  gap: 16,
  paddingInline: 24,
  background: '#FFFFFF',
  borderBottom: '1px solid rgba(226, 232, 240, 0.9)',
};

const avatarGradient = `linear-gradient(135deg, ${BRAND.primary}, ${BRAND.accent})`;

/**
 * Top application bar: nav trigger, brand wordmark, optional action slot
 * (period selector) and the account area.
 */
export function AppHeader({
  isMobile,
  navCollapsed,
  onToggleNav,
  onOpenMobileNav,
  actionsSlot,
}: AppHeaderProps) {
  return (
    <Layout.Header
      style={{
        ...headerStyle,
        paddingInline: isMobile ? 12 : 24,
        gap: isMobile ? 8 : 16,
      }}
    >
      {isMobile ? (
        <Button
          type="text"
          icon={<MenuOutlined />}
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
        />
      ) : (
        <Button
          type="text"
          icon={navCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={onToggleNav}
          aria-label={navCollapsed ? 'Expand navigation' : 'Collapse navigation'}
        />
      )}

      <BrandLogo withWordmark={!isMobile} size={isMobile ? 30 : 36} />

      <div style={{ flex: 1 }} />

      {actionsSlot}

      <Space size={16} align="center">
        <Tooltip title="Notifications">
          <Badge dot>
            <Button
              type="text"
              shape="circle"
              icon={<BellOutlined style={{ fontSize: 17, color: BRAND.text }} />}
              aria-label="Notifications"
            />
          </Badge>
        </Tooltip>
        <Space size={10} align="center">
          <Avatar style={{ background: avatarGradient }} icon={<UserOutlined />} />
          {!isMobile ? (
            <span style={{ fontWeight: 600, color: BRAND.inkSoft, whiteSpace: 'nowrap' }}>
              {USER_PROFILE.name}
            </span>
          ) : null}
        </Space>
      </Space>
    </Layout.Header>
  );
}
