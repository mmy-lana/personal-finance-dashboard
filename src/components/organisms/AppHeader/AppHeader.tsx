'use client';

import { MenuFoldOutlined, MenuOutlined, MenuUnfoldOutlined } from '@ant-design/icons';
import { Button, Layout } from 'antd';

import { BrandLogo } from '@/components/atoms/BrandLogo';
import { USER_PROFILE } from '@/lib/profile';

export interface AppHeaderProps {
  /** Below `md`: the menu button opens the navigation drawer. */
  isMobile: boolean;
  /** Current icon-only state of the desktop rail. */
  railCollapsed: boolean;
  onToggleRail: () => void;
  onOpenMobileNav: () => void;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

/**
 * Top bar: navigation trigger, brand lockup and the account area.
 *
 * Page-level controls are deliberately absent — each page renders its own filters
 * beside its title (see `PageHeader`), so the bar never mixes app chrome with a
 * page's state. There is no notification button either: the app has no
 * notification feed, and a bell with a permanent dot would be invented status.
 */
export function AppHeader({
  isMobile,
  railCollapsed,
  onToggleRail,
  onOpenMobileNav,
}: AppHeaderProps) {
  return (
    <Layout.Header className="ff-header">
      <div className="ff-header-inner">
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
            icon={railCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={onToggleRail}
            aria-label={railCollapsed ? 'Expand navigation' : 'Collapse navigation'}
          />
        )}

        <BrandLogo withWordmark={!isMobile} />

        <div className="ff-header-spacer" />

        <span className="ff-account">
          {!isMobile ? <span className="ff-account-name">{USER_PROFILE.name}</span> : null}
          <span className="ff-account-mark" aria-hidden="true">
            {initials(USER_PROFILE.name)}
          </span>
        </span>
      </div>
    </Layout.Header>
  );
}
