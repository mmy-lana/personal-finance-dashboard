import type { ThemeConfig } from 'antd';

import { BRAND } from './palette';

/**
 * Ant Design v5 theme, mapped onto the statement palette.
 *
 * Typography lives in `globals.css` as `--text-*` tokens; the values repeated
 * here are the antd component tokens that cannot read CSS variables (antd
 * resolves them into hashed styles at build time), so they are kept in exactly
 * two places — this object and the token block — with the same numbers.
 *
 * Radii are 2/3/4px on purpose: a statement has square corners, and a focus ring
 * stays legible without a pill silhouette.
 */
export const themeConfig: ThemeConfig = {
  token: {
    colorPrimary: BRAND.primary,
    colorInfo: BRAND.info,
    colorSuccess: BRAND.accent,
    colorError: BRAND.danger,
    colorWarning: BRAND.warning,
    colorLink: BRAND.primary,
    colorLinkHover: BRAND.primaryHover,
    colorTextBase: BRAND.ink,
    colorText: BRAND.text,
    colorTextHeading: BRAND.ink,
    colorTextSecondary: BRAND.text,
    colorBgBase: BRAND.surface,
    colorBgLayout: BRAND.bg,
    colorBgContainer: BRAND.surface,
    colorBorder: BRAND.borderStrong,
    colorBorderSecondary: BRAND.border,
    // Muted text as solid AA tokens: antd's alpha-derived secondary greys land
    // under 4.5:1 on these surfaces.
    colorTextPlaceholder: BRAND.textMuted,
    colorTextDescription: BRAND.textMuted,
    colorTextTertiary: BRAND.textMuted,
    fontFamily: 'var(--font-sans)',
    fontSize: 14,
    borderRadius: 4,
    borderRadiusLG: 4,
    borderRadiusSM: 3,
    controlHeight: 40,
    controlHeightLG: 44,
    controlHeightSM: 32,
    lineHeight: 1.55,
    boxShadow: 'none',
    boxShadowSecondary: '0 12px 32px -16px rgba(11, 18, 16, 0.24)',
  },
  components: {
    Layout: {
      siderBg: BRAND.siderInk,
      headerBg: BRAND.surface,
      bodyBg: BRAND.bg,
      headerHeight: 64,
      headerPadding: '0 24px',
    },
    Menu: {
      // Dark rail: bone type on ink; the selected row is a tint of the primary.
      darkItemBg: BRAND.siderInk,
      darkSubMenuItemBg: BRAND.siderInkSoft,
      darkItemColor: BRAND.siderTextMuted,
      darkItemHoverColor: BRAND.siderText,
      darkItemSelectedBg: 'rgba(47, 107, 87, 0.28)',
      darkItemSelectedColor: BRAND.siderText,
      itemHeight: 42,
      itemBorderRadius: 3,
      itemMarginInline: 8,
      iconSize: 16,
    },
    Card: {
      borderRadiusLG: 4,
      paddingLG: 20,
      headerFontSize: 16,
      boxShadowTertiary: 'none',
    },
    Table: {
      headerBg: BRAND.surfaceAlt,
      headerColor: BRAND.textMuted,
      headerSplitColor: 'transparent',
      rowHoverBg: BRAND.surfaceAlt,
      borderColor: BRAND.border,
      cellPaddingBlock: 12,
      cellPaddingInline: 16,
      headerBorderRadius: 3,
    },
    Statistic: {
      titleFontSize: 13,
      contentFontSize: 26,
    },
    Tag: {
      defaultBg: BRAND.surfaceAlt,
      defaultColor: BRAND.text,
    },
    Button: {
      fontWeight: 500,
      primaryShadow: 'none',
      defaultShadow: 'none',
      dangerShadow: 'none',
    },
    Segmented: {
      itemSelectedBg: BRAND.surface,
      itemSelectedColor: BRAND.ink,
      trackBg: BRAND.surfaceAlt,
      trackPadding: 3,
    },
    Tooltip: {
      colorBgSpotlight: BRAND.ink,
      colorTextLightSolid: BRAND.siderText,
    },
    Drawer: {
      colorBgElevated: BRAND.surface,
    },
    Modal: {
      titleFontSize: 18,
    },
  },
};
