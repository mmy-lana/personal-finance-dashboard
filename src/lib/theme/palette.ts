/**
 * FinFlow palette — a printed bank statement, not a SaaS gradient.
 *
 * The scheme is deliberately narrow: one neutral family (a green-shifted ink
 * ramp), one primary (verdigris, the colour of money coming in), and three
 * semantic inks for money moving out, attention and information. Category hues
 * are drawn from the same muted family so no chart reads as a stock palette
 * swatch.
 *
 * Ratios are measured against `#FFFFFF` unless stated, from WCAG 2.1 relative
 * luminance; `pnpm contrast` re-derives all of them plus the sider pairs and
 * fails when one regresses.
 */
export const BRAND = {
  /* Primary — verdigris. White on it: 6.44:1; it on white: 6.44:1. */
  primary: '#0F6B57',
  primaryHover: '#0B5745',
  primaryActive: '#094438',
  primaryTint: '#E7F1EC',

  /* Credit / money in — verdigris family, softer step for chart fills. */
  accent: '#0F6B57',
  accentSoft: '#2F6B57',

  /* Debit / money out — clay. 6.45:1 on white. */
  danger: '#A63A26',
  dangerHover: '#8C2F1E',
  dangerTint: '#F7E8E3',

  /* Attention — ochre. 5.92:1 on white. */
  warning: '#8A5A0E',
  warningTint: '#F8EEDA',

  /* Information / transfers — petrol. 8.88:1 on white. */
  info: '#2B4C6F',
  infoTint: '#E6EDF4',

  /* Ink ramp — green-shifted neutrals, not a grey stack. */
  ink: '#0B1210', // 18.95:1 — headings and figures
  inkSoft: '#1D2723', // 15.37:1 — strong body
  text: '#46564E', // 7.77:1 — body copy
  textMuted: '#5C6B63', // 5.62:1 — captions, axis ticks

  /* Surfaces and rules. */
  bg: '#F1F3F1', // canvas, bone-cool
  surface: '#FFFFFF', // cards and header
  surfaceAlt: '#F7F8F6', // table head, inset rows
  border: '#E1E4E0', // decorative hairline
  borderStrong: '#7F8B84', // control boundaries — 3.54:1, WCAG 1.4.11

  /* Focus ring — 7.25:1 on white, 10.75:1 on the sider ink. */
  focus: '#17624F',

  /* Dark navigation rail: ink stock with bone type. */
  siderInk: '#0B1210',
  siderInkSoft: '#121A17',
  siderText: '#EDEFEA', // 16.36:1 on siderInk
  siderTextMuted: '#94A29A', // 7.12:1 on siderInk
  siderRule: '#23302B',
} as const;

/**
 * Category hues. Every one sits between 5.6:1 and 9.1:1 on white, so a swatch
 * can carry a label or a chart segment without a second text token. Income
 * categories reuse the verdigris, plum and petrol ends of the same family.
 */
export const CATEGORY_COLORS: Record<string, string> = {
  Housing: '#1F4E5F',
  'Food & Dining': '#A63A26',
  Transport: '#3C5A3F',
  Shopping: '#7A4A2B',
  Entertainment: '#6B3F63',
  Health: '#2F6B57',
  Utilities: '#455A72',
  Travel: '#2B4C6F',
  Education: '#8A5A0E',
  'Other Expense': '#5C6B63',
  Salary: '#0F6B57',
  Freelance: '#2B6E7A',
  Investments: '#3C5A3F',
  Refunds: '#6B3F63',
  'Other Income': '#5C6B63',
} as const;

export type BrandColor = keyof typeof BRAND;
