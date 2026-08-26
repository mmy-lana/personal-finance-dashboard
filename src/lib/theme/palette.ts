/**
 * FinFlow brand palette — modern banking app, light theme.
 * Single source of truth for every color used across the app
 * (antd tokens, recharts theme, inline gradients).
 */
export const BRAND = {
  primary: '#0B5FFF', // deep banking blue
  primaryHover: '#094FD9',
  primaryActive: '#073FB0',
  accent: '#00C2A8', // teal — income / positive
  danger: '#F5222D', // expense / negative
  warning: '#FAAD14',
  ink: '#0F172A', // near-black headings
  inkSoft: '#334155',
  text: '#475569',
  textMuted: '#94A3B8',
  border: '#E2E8F0',
  bg: '#F5F7FB', // app background — cool light grey
  surface: '#FFFFFF', // card surface
  surfaceAlt: '#F8FAFC',
} as const;

export const CATEGORY_COLORS: Record<string, string> = {
  Housing: '#0B5FFF',
  'Food & Dining': '#00C2A8',
  Transport: '#7C3AED',
  Shopping: '#F59E0B',
  Entertainment: '#EC4899',
  Health: '#10B981',
  Utilities: '#6366F1',
  Travel: '#0EA5E9',
  Education: '#F97316',
  'Other Expense': '#94A3B8',
  Salary: '#0B5FFF',
  Freelance: '#00C2A8',
  Investments: '#7C3AED',
  Refunds: '#10B981',
  'Other Income': '#94A3B8',
} as const;

export type BrandColor = keyof typeof BRAND;
