import type { ThemeConfig } from 'antd';

import { BRAND } from './palette';

/**
 * Ant Design v5 theme configuration.
 * Light algorithm (default) with banking-brand token overrides.
 */
export const themeConfig: ThemeConfig = {
  algorithm: undefined,
  token: {
    colorPrimary: BRAND.primary,
    colorSuccess: BRAND.accent,
    colorError: BRAND.danger,
    colorWarning: BRAND.warning,
    colorTextBase: BRAND.ink,
    colorBgBase: BRAND.surface,
    colorBgLayout: BRAND.bg,
    colorBorder: BRAND.border,
    borderRadius: 12,
    fontFamily:
      "var(--font-inter), -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    fontSize: 14,
    controlHeight: 38,
    boxShadowSecondary: '0 6px 24px rgba(15, 23, 42, 0.08)',
  },
  components: {
    Layout: {
      siderBg: BRAND.surface,
      headerBg: BRAND.surface,
      bodyBg: BRAND.bg,
      headerHeight: 64,
      headerPadding: '0 24px',
    },
    Card: {
      borderRadiusLG: 16,
      boxShadowTertiary: '0 1px 2px rgba(15, 23, 42, 0.04)',
      paddingLG: 24,
    },
    Table: {
      headerBg: BRAND.surfaceAlt,
      headerColor: BRAND.textMuted,
      rowHoverBg: '#F1F5F9',
      cellPaddingBlock: 14,
    },
    Statistic: {
      titleFontSize: 13,
      contentFontSize: 28,
    },
    Menu: {
      itemSelectedBg: 'rgba(11, 95, 255, 0.08)',
      itemSelectedColor: BRAND.primary,
      itemHeight: 44,
    },
  },
};
