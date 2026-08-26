# PLAN.md — Personal Finance Dashboard (Income vs Expense)

**Project**: `finflow` — a frontend-only personal finance dashboard comparing income vs expense.
**Stack**: Next.js (App Router) + Ant Design v5 + Recharts + TypeScript.
**Aesthetic**: Modern banking app — light theme, premium, clean, data-dense but elegant.
**Working directory**: `/Users/hikari/lana/project-learning-2026/finflow`
**Current state**: Directory exists, is empty, and is **NOT a git repository**. Phase 1 will initialize git.
**Package manager**: `pnpm` exclusively (verified: pnpm 11.22.0, Node v24.16.0 available).

---

## 1. Exact pnpm CLI Init Commands

All commands are run from `/Users/hikari/lana/project-learning-2026/finflow`. No `touch` on config files — every JSON/YAML/JS config is written as a complete, minimal, valid file via the Write tool.

```bash
# 1.1 Scaffold Next.js in place (empty dir). No Tailwind (we use antd theme tokens).
pnpm create next-app@latest . \
  --typescript \
  --app \
  --src-dir \
  --eslint \
  --no-tailwind \
  --import-alias "@/*" \
  --use-pnpm

# 1.2 Initialize git (dir is currently not a repo)
git init
git add -A
git commit -m "chore: scaffold next.js app"

# 1.3 Install runtime dependencies
pnpm add antd @ant-design/icons @ant-design/nextjs-registry recharts dayjs

# 1.4 Install dev dependencies (types + lint already present from scaffold)
pnpm add -D @types/react @types/react-dom @types/node

# 1.5 Verify the toolchain
pnpm dev      # smoke check on http://localhost:3000
pnpm lint
pnpm build
```

**Rationale for flags**
- `--app` → App Router (not Pages Router).
- `--src-dir` → all source under `src/` (domain-driven layout).
- `--no-tailwind` → styling driven by antd `ConfigProvider` theme tokens + CSS modules / inline gradients; avoids duplicate styling systems.
- `--import-alias "@/*"` → clean imports: `@/domain/finance/types`.

---

## 2. Dependencies & UI Libraries

### Runtime
| Package | Purpose |
|---|---|
| `next` | App Router framework (from scaffold). |
| `react`, `react-dom` | UI runtime (from scaffold). |
| `antd` | v5 component library: Layout, Row/Col, Card, Statistic, Table, Progress, Tag, Segmented, ConfigProvider. |
| `@ant-design/icons` | Icon set for sider, KPI accents, table actions. |
| `@ant-design/nextjs-registry` | Official `AntdRegistry` for SSR style injection in App Router (prevents FOUC / hydration mismatch). |
| `recharts` | **Primary chart library** (see §3). |
| `dayjs` | Date formatting (antd v5 peer); month labels and `YYYY-MM` parsing. |

### Dev
| Package | Purpose |
|---|---|
| `typescript` | Type checking. |
| `eslint`, `eslint-config-next` | Lint (from scaffold). |
| `@types/react`, `@types/react-dom`, `@types/node` | Ambient types. |

**No other UI libraries.** No Tailwind, no styled-components, no emotion, no `@ant-design/charts`, no D3 directly. This keeps the bundle lean and the styling system singular.

---

## 3. Charting Approach — Decision

**Primary chart library: `recharts`.**

### Justification
1. **Stable, mature API** — `@ant-design/charts` v2 has gone through breaking rewrites (G2 → G2Plot → `@ant-design/charts` React wrapper); recharts has a stable, predictable composable component API (`<AreaChart>`, `<BarChart>`, `<PieChart>`, `<LineChart>`).
2. **Composable React** — charts are JSX trees, easy to wrap in our organism components.
3. **First-class SVG gradients** — `<defs><linearGradient>` for the premium banking look (soft area fills, gradient bars).
4. **Custom tooltips** — render antd `Card`/`Statistic` inside `<CustomTooltip>` for branded currency tooltips.
5. **Axis formatting** — `tickFormatter` on `XAxis`/`YAxis` gives exact control over currency/month formatting.
6. **Small, tree-shakeable bundle** — only the chart types we import ship.
7. **Plays well with antd theme tokens** — we map our brand palette (from `lib/theme/palette.ts`) into a `recharts` theme object in `lib/chart/chartTheme.ts`.

### Division of labor
- **recharts**: BarChart (income vs expense), AreaChart (balance trend), PieChart (category donut).
- **antd**: `Statistic` (KPI values), `Progress` (savings-rate ring + category share bars), `Table` (recent transactions), `Tag` (txn status / category).

### Required chart compositions (built as organisms, see §6)
| Chart | recharts components | Data shape |
|---|---|---|
| Income vs Expense | `BarChart` + 2 `Bar` (income, expense) + `CartesianGrid` + `XAxis` + `YAxis` + `Tooltip` + `Legend` | `MonthlySummary[]` |
| Balance Trend | `AreaChart` + `Area` (gradient fill) + `XAxis` + `YAxis` + `Tooltip` | `BalancePoint[]` |
| Category Breakdown | `PieChart` + `Pie` (innerRadius/outerRadius donut) + `Tooltip` + `Legend` | `CategoryBreakdown` |

---

## 4. Folder Tree — ATOMIC + Domain-Driven (under `src/`)

```
finflow/
├── .vscode/
│   └── settings.json
├── public/
│   └── favicon.ico
├── src/
│   ├── app/
│   │   ├── layout.tsx                  # Root layout: <html><body>, providers, fonts
│   │   ├── page.tsx                    # Renders <DashboardPage /> (default route)
│   │   ├── providers.tsx               # 'use client' — AntdRegistry + ConfigProvider + antd App
│   │   └── globals.css                 # CSS reset + brand background + font vars only
│   │
│   ├── components/
│   │   ├── atoms/                      # Thin wrappers / primitives over antd base
│   │   │   ├── BrandLogo/
│   │   │   │   ├── BrandLogo.tsx
│   │   │   │   └── index.ts
│   │   │   ├── CurrencyText/
│   │   │   │   ├── CurrencyText.tsx    # styled <Statistic> value or formatted span
│   │   │   │   └── index.ts
│   │   │   ├── DeltaTag/
│   │   │   │   ├── DeltaTag.tsx        # up/down colored Tag with % vs previous
│   │   │   │   └── index.ts
│   │   │   └── SectionTitle/
│   │   │       ├── SectionTitle.tsx
│   │   │       └── index.ts
│   │   │
│   │   ├── molecules/                  # Composed, single-purpose units
│   │   │   ├── KpiCard/
│   │   │   │   ├── KpiCard.tsx         # antd Card + Statistic + icon + DeltaTag
│   │   │   │   ├── KpiCard.types.ts
│   │   │   │   └── index.ts
│   │   │   ├── ChartCard/
│   │   │   │   ├── ChartCard.tsx       # Card shell w/ title, toolbar slot, ResponsiveContainer slot
│   │   │   │   └── index.ts
│   │   │   ├── CategoryLegendItem/
│   │   │   │   ├── CategoryLegendItem.tsx
│   │   │   │   └── index.ts
│   │   │   └── FilterSegmented/
│   │   │       ├── FilterSegmented.tsx # antd Segmented: 1M / 6M / 12M
│   │   │       └── index.ts
│   │   │
│   │   ├── organisms/                  # Large, data-driven sections
│   │   │   ├── AppShell/
│   │   │   │   ├── AppShell.tsx        # antd Layout: Sider + Header + Content
│   │   │   │   ├── AppShell.types.ts
│   │   │   │   └── index.ts
│   │   │   ├── AppSider/
│   │   │   │   ├── AppSider.tsx        # desktop fixed sider; mobile Drawer variant
│   │   │   │   └── index.ts
│   │   │   ├── AppHeader/
│   │   │   │   ├── AppHeader.tsx       # brand, period selector, account avatar
│   │   │   │   └── index.ts
│   │   │   ├── KpiSummaryRow/
│   │   │   │   ├── KpiSummaryRow.tsx   # responsive Row/Col of 4 KpiCard
│   │   │   │   └── index.ts
│   │   │   ├── IncomeExpenseChart/
│   │   │   │   ├── IncomeExpenseChart.tsx
│   │   │   │   ├── IncomeExpenseChart.types.ts
│   │   │   │   └── index.ts
│   │   │   ├── BalanceTrendChart/
│   │   │   │   ├── BalanceTrendChart.tsx
│   │   │   │   └── index.ts
│   │   │   ├── CategoryDonut/
│   │   │   │   ├── CategoryDonut.tsx
│   │   │   │   └── index.ts
│   │   │   └── RecentTransactionsTable/
│   │   │       ├── RecentTransactionsTable.tsx
│   │   │       ├── RecentTransactionsTable.columns.tsx
│   │   │       └── index.ts
│   │   │
│   │   └── pages/                      # Page-level compositions (one per route)
│   │       └── DashboardPage/
│   │           ├── DashboardPage.tsx
│   │           ├── DashboardPage.types.ts
│   │           └── index.ts
│   │
│   ├── domain/                         # Domain-driven core: finance
│   │   └── finance/
│   │       ├── types/
│   │       │   ├── transaction.types.ts
│   │       │   ├── summary.types.ts
│   │       │   ├── breakdown.types.ts
│   │       │   ├── balance.types.ts
│   │       │   ├── kpi.types.ts
│   │       │   └── index.ts            # barrel re-exports
│   │       ├── constants/
│   │       │   ├── categories.ts       # union lists + display labels
│   │       │   ├── palette.ts          # category color map
│   │       │   └── currency.ts         # currency code, locale, symbol
│   │       ├── mock/
│   │       │   ├── transactions.mock.ts    # 12 months, ~120 typed rows
│   │       │   └── index.ts
│   │       └── selectors/
│   │           ├── computeMonthlySummaries.ts
│   │           ├── computeCategoryBreakdown.ts
│   │           ├── computeBalanceTrend.ts
│   │           ├── computeKpis.ts
│   │           ├── getRecentTransactions.ts
│   │           └── index.ts
│   │
│   ├── lib/                            # Cross-cutting infrastructure
│   │   ├── format/
│   │   │   ├── formatCurrency.ts
│   │   │   ├── formatPercent.ts
│   │   │   ├── formatMonth.ts
│   │   │   └── index.ts
│   │   ├── theme/
│   │   │   ├── palette.ts              # brand color palette (primary, neutrals, semantic)
│   │   │   ├── tokens.ts               # antd ThemeConfig: token, components, algorithm
│   │   │   └── index.ts
│   │   └── chart/
│   │       ├── chartTheme.ts           # recharts palette, gradient defs, grid style
│   │       ├── formatters.ts           # axisTickCurrency, tooltipCurrency, monthLabel
│   │       └── CustomTooltip.tsx       # branded tooltip shell
│   │
│   └── types/                          # App-wide ambient types
│       └── common.types.ts             # Maybe<T>, PeriodPreset, etc.
│
├── next.config.mjs
├── package.json
├── tsconfig.json
├── .eslintrc.json
├── .gitignore
├── pnpm-lock.yaml
└── PLAN.md
```

**Rules for the tree**
- Every component folder has a barrel `index.ts` — imports are `@/components/organisms/KpiSummaryRow`.
- `.types.ts` files colocate prop/data types per component.
- Selectors are **pure functions** taking typed inputs and returning typed outputs — no React, no I/O.
- `domain/finance` is the only domain (single-domain app); structure still uses the `domain/<name>/{types,constants,mock,selectors}` pattern so future domains slot in cleanly.

---

## 5. Typed Data Models (zero placeholders, zero TODOs)

All types live under `src/domain/finance/types/`. Currency values are non-negative numbers in the account currency (USD by default). Dates are ISO `YYYY-MM-DD` strings.

### `transaction.types.ts`
```ts
export type TxnType = 'income' | 'expense';
export type TxnStatus = 'completed' | 'pending' | 'failed';

export type ExpenseCategory =
  | 'Housing'
  | 'Food & Dining'
  | 'Transport'
  | 'Shopping'
  | 'Entertainment'
  | 'Health'
  | 'Utilities'
  | 'Travel'
  | 'Education'
  | 'Other Expense';

export type IncomeCategory =
  | 'Salary'
  | 'Freelance'
  | 'Investments'
  | 'Refunds'
  | 'Other Income';

export type TxnCategory = ExpenseCategory | IncomeCategory;

export interface Transaction {
  id: string;
  date: string;            // 'YYYY-MM-DD'
  description: string;
  category: TxnCategory;
  type: TxnType;
  amount: number;          // always >= 0, in account currency
  account: string;         // e.g. 'Checking', 'Savings', 'Credit Card'
  status: TxnStatus;
}
```

### `summary.types.ts`
```ts
export interface MonthlySummary {
  month: string;           // 'YYYY-MM'
  label: string;           // 'Jan', 'Feb', ...
  income: number;          // sum of income amounts in month
  expense: number;         // sum of expense amounts in month
  net: number;             // income - expense
  savingsRate: number;     // net / income, 0..1 (0 when income === 0)
}
```

### `breakdown.types.ts`
```ts
import type { TxnType } from './transaction.types';

export interface CategoryBreakdownItem {
  category: string;
  amount: number;
  share: number;           // amount / total, 0..1
  type: TxnType;
  color: string;           // from palette
}

export type CategoryBreakdown = CategoryBreakdownItem[];
```

### `balance.types.ts`
```ts
export interface BalancePoint {
  month: string;           // 'YYYY-MM'
  label: string;           // 'Jan', ...
  balance: number;         // cumulative running balance
  income: number;
  expense: number;
}
```

### `kpi.types.ts`
```ts
export interface KpiSummary {
  totalIncome: number;
  totalExpense: number;
  netSavings: number;       // totalIncome - totalExpense
  savingsRate: number;      // netSavings / totalIncome, 0..1
  incomeDelta: number;      // (current - previous) / previous, signed ratio
  expenseDelta: number;     // signed ratio
  savingsRateDelta: number; // signed ratio (percentage points stored as ratio)
}
```

### `common.types.ts`
```ts
export type PeriodPreset = '1M' | '6M' | '12M';
```

### Selectors (signatures, implemented in Phase 3)
```ts
computeMonthlySummaries(txns: Transaction[]): MonthlySummary[];
computeCategoryBreakdown(txns: Transaction[], type: TxnType): CategoryBreakdown;
computeBalanceTrend(summaries: MonthlySummary[], startingBalance: number): BalancePoint[];
computeKpis(summaries: MonthlySummary[], currentMonth: string): KpiSummary;
getRecentTransactions(txns: Transaction[], limit: number): Transaction[]; // sorted desc by date
```

### Mock data spec
- 12 months of `Transaction` rows, ~120 total, realistic descriptions and categories.
- Two recurring income rows/month (Salary, Investments dividend), occasional Freelance.
- Expenses spread across all `ExpenseCategory` values with believable weights.
- All amounts within plausible ranges (Salary ~ 6500–7500, Rent ~ 2200, etc.).
- Fully typed (array typed `Transaction[]`), exported as `MOCK_TRANSACTIONS`.

---

## 6. Pages / Sections

Single route: `/` → `DashboardPage`. (App Router; future routes like `/transactions`, `/settings` reserved but not built.)

### `DashboardPage` composition (top → bottom)
1. `AppShell` (Sider + Header + Content).
2. `KpiSummaryRow` — 4 `KpiCard`s:
   - **Total Income** (Statistic, up icon, green DeltaTag vs previous period).
   - **Total Expense** (Statistic, down icon, red DeltaTag — up-in-expense-is-bad coloring).
   - **Net Savings** (Statistic, brand-colored).
   - **Savings Rate** (Statistic + antd `Progress` ring, %).
3. Row A: `IncomeExpenseChart` (BarChart, ~60% width on desktop) + `CategoryDonut` (PieChart, ~40% width).
4. Row B: `BalanceTrendChart` (AreaChart, full width).
5. Row C: `RecentTransactionsTable` (antd Table, full width, top 10 by date desc).

### Period filter
`FilterSegmented` (`1M` / `6M` / `12M`) in `AppHeader` controls the date window; selectors re-filter mock data. Default `12M`. State held in `DashboardPage` via `useState` (no global store needed — single page, local state sufficient).

---

## 7. Theme — Modern Banking App (light)

### Brand palette (`lib/theme/palette.ts`)
```ts
export const BRAND = {
  primary:      '#0B5FFF',  // deep banking blue
  primaryHover: '#094FD9',
  primaryActive:'#073FB0',
  accent:       '#00C2A8',  // teal — income / positive
  danger:       '#F5222D',  // expense / negative
  warning:      '#FAAD14',
  ink:          '#0F172A',  // near-black headings
  inkSoft:      '#334155',
  text:         '#475569',
  textMuted:    '#94A3B8',
  border:       '#E2E8F0',
  bg:           '#F5F7FB',  // app background — cool light grey
  surface:      '#FFFFFF',  // card surface
  surfaceAlt:   '#F8FAFC',
} as const;

export const CATEGORY_COLORS: Record<string, string> = {
  Housing:         '#0B5FFF',
  'Food & Dining': '#00C2A8',
  Transport:       '#7C3AED',
  Shopping:        '#F59E0B',
  Entertainment:   '#EC4899',
  Health:          '#10B981',
  Utilities:       '#6366F1',
  Travel:          '#0EA5E9',
  Education:       '#F97316',
  'Other Expense': '#94A3B8',
  Salary:          '#0B5FFF',
  Freelance:       '#00C2A8',
  Investments:     '#7C3AED',
  Refunds:         '#10B981',
  'Other Income':  '#94A3B8',
} as const;
```

### antd `ConfigProvider` tokens (`lib/theme/tokens.ts`)
```ts
import type { ThemeConfig } from 'antd';
import { BRAND } from './palette';

export const themeConfig: ThemeConfig = {
  algorithm: undefined, // default light algorithm (no dark)
  token: {
    colorPrimary: BRAND.primary,
    colorSuccess: BRAND.accent,
    colorError:   BRAND.danger,
    colorWarning: BRAND.warning,
    colorTextBase: BRAND.ink,
    colorBgBase:   '#FFFFFF',
    colorBgLayout: BRAND.bg,
    colorBorder:   BRAND.border,
    borderRadius:  12,
    fontFamily: "var(--font-inter), -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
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
      boxShadowTertiary: '0 1px 2px rgba(15,23,42,0.04)',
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
```

### Typography & spacing
- Font: `next/font/google` Inter (loaded in `app/layout.tsx`, exposed as `--font-inter`).
- Headings: `ink`, weights 600/700.
- Numeric values: tabular-nums via `font-variant-numeric: tabular-nums` on `Statistic` content (set in `globals.css`).
- Spacing scale: 8px base (gutter 24, card padding 24, section gap 24).

### Graph styling
- **BarChart (income vs expense)**: rounded bar radius `[6,6,0,0]`, income=`BRAND.accent`, expense=`BRAND.danger`, `CartesianGrid` vertical=false, stroke `#EEF2F7` dashed.
- **AreaChart (balance trend)**: single gradient fill `linearGradient` from `rgba(11,95,255,0.28)` → `rgba(11,95,255,0.02)`, line stroke `BRAND.primary` width 2.5, no dots (active dot on hover).
- **PieChart (donut)**: innerRadius 62%, outerRadius 90%, `paddingAngle: 2`, colors from `CATEGORY_COLORS`.
- **Tooltips**: custom `CustomTooltip` — antd-styled box with `Statistic`-formatted currency, category color dot, month label.
- **Axes**: `YAxis tickFormatter={axisTickCurrency}` (compact `$1.2k`), `XAxis` month short labels, both axis line hidden, tick color `BRAND.textMuted`, fontSize 12.

---

## 8. Responsive Strategy

### Breakpoints (antd `Grid.useBreakpoint`)
| Token | Min width | Used as |
|---|---|---|
| `xs` | < 576px | mobile portrait |
| `sm` | ≥ 576px | mobile landscape / small tablet |
| `md` | ≥ 768px | tablet |
| `lg` | ≥ 992px | desktop |
| `xl` | ≥ 1200px | wide desktop |
| `xxl` | ≥ 1600px | (content max-width cap at 1440) |

### Behavior per layout

#### Navigation (AppSider + AppHeader)
- **Desktop (≥ lg)**: Fixed left `Sider` width 232px, collapsible to 80px (icon-only) via header trigger. `Header` shows brand wordmark, period `Segmented`, account avatar. Content max-width 1440px, centered on `xxl`.
- **Tablet (md, sm)**: Sider collapses to icon-only (80px) by default; expandable on click.
- **Mobile (< md)**: Sider hidden; `AppHeader` shows hamburger `Button` that opens an antd `Drawer` containing the same `Menu` (placement left, width 260). Header period selector stays inline (compact).

#### KPI cards (KpiSummaryRow)
- **Desktop (≥ md)**: antd `Row gutter={[24,24]}` with 4 `Col` at `xs={24} sm={12} lg={6}` → 4 across.
- **Tablet (sm/md)**: 2 across.
- **Mobile (< sm)**: 1 per row, stacked, full width.

#### Charts grid
- **Desktop (≥ lg)**: Row A is `Col span={14}` (Income vs Expense) + `Col span={10}` (Category Donut). Row B (Balance Trend) full width. Wrapped in `ResponsiveContainer` height 320 for bars, 300 for donut, 280 for area.
- **Tablet (md)**: Row A stacks to 2 full-width rows; heights 280.
- **Mobile (< md)**: All charts stack vertically full-width; heights reduced to 240; legend moved below chart (`PieChart` legend vertical 2-col); axis tick density reduced via `interval="preserveStartEnd"`.

#### Tables (RecentTransactionsTable)
- **Desktop (≥ md)**: Full columns: Date | Description | Category | Account | Type | Amount | Status. Fixed header, zebra off, hover row.
- **Tablet (sm/md)**: Hide `Account` column; enable horizontal scroll `scroll={{ x: 720 }}`.
- **Mobile (< sm)**: Hide `Account` + `Type`; keep Date | Description | Category | Amount | Status; `scroll={{ x: 520 }}`; category rendered as compact `Tag`; amount right-aligned with tabular-nums. Pagination hidden (showing top 10 only).
- **Column responsiveness**: implemented via a `useBreakpoint` hook returning a column array filtered by `breakpoint.lg / sm` flags — no CSS hacks.

#### Forms (reserved, e.g. future filter drawer)
- **Desktop**: antd `Form layout="horizontal"` with `labelCol={{ span: 6 }}`.
- **Mobile**: `layout="vertical"`, full-width inputs, submit button full width.

---

## 9. Deploy Config Notes

### Vercel (recommended)
- **Framework preset**: Next.js (auto-detected).
- **Install command**: `pnpm install --frozen-lockfile`.
- **Build command**: `pnpm build`.
- **Output directory**: handled by Vercel (`.next`), do not set manually.
- **Node version**: set `NODE_VERSION=20` (or 22) in Project → Settings → Environment Variables. (Local dev uses Node 24; Vercel runtime supports 20.x/22.x.)
- **No env vars required** (frontend-only, mock data). Reserve `NEXT_PUBLIC_CURRENCY` / `NEXT_PUBLIC_API_BASE` for future backend.
- `next.config.mjs`: minimal, `reactStrictMode: true`. No `output: 'export'` (we keep SSR for antd registry). If static export desired later, switch to `output: 'export'` and remove `AntdRegistry` server usage.

### Netlify (alternative)
- **Plugin**: `@netlify/plugin-nextjs` (auto-detected for Next.js).
- **Build command**: `pnpm build`.
- **Publish directory**: `.next` (plugin handles SSR/ISR).
- Set `NEXT_PLUGIN_NO_PREBUILT=1` if using a custom pnpm Node version via `.nvmrc` (write `.nvmrc` with `20`).
- No redirects needed (single route).

### Shared
- Commit `pnpm-lock.yaml`; never commit `node_modules` or `.next`.
- Add `.gitignore` entries: `node_modules`, `.next`, `out`, `.env*.local`, `.DS_Store`, `*.log`.
- Both platforms read `package.json` scripts `dev`/`build`/`start`; no platform-specific script needed.

---

## 10. Phase Checklist (executable in order)

Each phase ends with a verification step and a `git commit` (per AGENTS.md commit discipline). Never `git push`.

### Phase 1 — Scaffold & Toolchain
- [ ] Run `pnpm create next-app@latest . --typescript --app --src-dir --eslint --no-tailwind --import-alias "@/*" --use-pnpm`.
- [ ] `git init` + initial commit `chore: scaffold next.js app`.
- [ ] `pnpm add antd @ant-design/icons @ant-design/nextjs-registry recharts dayjs`.
- [ ] `pnpm add -D @types/react @types/react-dom @types/node`.
- [ ] Write minimal valid `.gitignore` (node_modules, .next, out, .env*.local, .DS_Store).
- [ ] Write `.vscode/settings.json` (format on save, eslint validate).
- [ ] **Verify**: `pnpm dev` boots on :3000; `pnpm lint` clean; `pnpm build` succeeds.
- [ ] Commit: `chore: install antd, recharts, dayjs; baseline configs`.

### Phase 2 — Theme & Layout
- [ ] Write `src/lib/theme/palette.ts` (BRAND + CATEGORY_COLORS).
- [ ] Write `src/lib/theme/tokens.ts` (themeConfig).
- [ ] Write `src/app/providers.tsx` (`'use client'`, `AntdRegistry` + `ConfigProvider theme={themeConfig}` + antd `App`).
- [ ] Wire `next/font/google` Inter in `app/layout.tsx`; expose `--font-inter`.
- [ ] Write `app/globals.css` (reset, body bg, tabular-nums on `.ant-statistic-content-value`).
- [ ] Build `AppShell`, `AppSider`, `AppHeader`, `BrandLogo` (responsive per §8 nav spec).
- [ ] Mount `AppShell` in `app/layout.tsx` content slot.
- [ ] **Verify**: `pnpm dev` — sider + header render, theme tokens applied (primary blue buttons), no FOUC, no hydration warnings in console.
- [ ] Commit: `feat(theme): brand palette, antd configprovider, app shell layout`.

### Phase 3 — Data Layer
- [ ] Write all `domain/finance/types/*.types.ts` per §5.
- [ ] Write `domain/finance/constants/{categories,palette,currency}.ts`.
- [ ] Write `domain/finance/mock/transactions.mock.ts` (12 months, ~120 typed rows, `Transaction[]`).
- [ ] Implement all selectors in `domain/finance/selectors/` with pure typed functions.
- [ ] Write `lib/format/{formatCurrency,formatPercent,formatMonth}.ts`.
- [ ] Write `lib/chart/{chartTheme,formatters,CustomTooltip.tsx}`.
- [ ] **Verify**: `pnpm build` passes with zero type errors; selectors return expected shapes when run against mock data (quick `console.log` smoke in a temp route, then removed).
- [ ] Commit: `feat(domain): finance types, mock data, selectors, formatters`.

### Phase 4 — Components (Atoms → Molecules → Organisms)
- [ ] **Atoms**: `CurrencyText`, `DeltaTag`, `SectionTitle`.
- [ ] **Molecules**: `KpiCard` (Card + Statistic + icon + DeltaTag), `ChartCard`, `CategoryLegendItem`, `FilterSegmented`.
- [ ] **Organisms**:
  - [ ] `KpiSummaryRow` (responsive Row/Col of 4 KpiCard; consumes `KpiSummary`).
  - [ ] `IncomeExpenseChart` (recharts BarChart inside ChartCard; uses `MonthlySummary[]`).
  - [ ] `CategoryDonut` (recharts PieChart donut; `CategoryBreakdown`; legend + share list).
  - [ ] `BalanceTrendChart` (recharts AreaChart with gradient; `BalancePoint[]`).
  - [ ] `RecentTransactionsTable` (antd Table; responsive columns via `useBreakpoint`).
- [ ] Each component typed via colocated `.types.ts`; zero `any`, zero `// TODO`.
- [ ] **Verify**: import each organism into a scratch route (visual check) — render with mock data; `pnpm lint` clean; `pnpm build` succeeds.
- [ ] Commit per logical unit: `feat(components): kpi summary row`, `feat(components): income vs expense chart`, etc. (small scoped commits).

### Phase 5 — Pages & State
- [ ] Write `pages/DashboardPage/DashboardPage.tsx` composing all organisms.
- [ ] Local state: `useState<PeriodPreset>('12M')`; derive filtered transactions, summaries, breakdowns, balance trend, kpis via selectors.
- [ ] Wire `FilterSegmented` in `AppHeader` to the page state (lift via props or co-locate header into page; choose prop-passing).
- [ ] Replace default `app/page.tsx` content with `<DashboardPage />`.
- [ ] **Verify**: `pnpm dev` — full dashboard renders, period filter re-runs selectors, charts animate, table paginates/scrolls on mobile width via browser devtools.
- [ ] Commit: `feat(pages): dashboard overview with kpis, charts, transactions table`.

### Phase 6 — Verify & Polish
- [ ] `pnpm lint` — zero warnings.
- [ ] `pnpm build` — succeeds, no type errors, no unoptimized warnings.
- [ ] Responsive pass: Chrome devtools at 375px, 768px, 1024px, 1440px — confirm nav, KPI grid, charts, table all behave per §8.
- [ ] Accessibility pass: chart containers have `title`/`aria-label`; table has row/column semantics; color contrast ≥ AA for text.
- [ ] Remove any scratch/temp code; confirm no `console.log` left in committed source.
- [ ] Final commit: `chore: polish responsive + a11y; verify build`.
- [ ] Print final `pnpm build` output size summary.

### Phase 7 — Deploy (manual, out of scope for build agent)
- Push to GitHub, import to Vercel, confirm preview deploy. No code changes.

---

## 11. Conventions & Guardrails (from AGENTS.md)

- **pnpm only** — never `npm`/`yarn`.
- **No `touch` on JSON/YAML configs** — write complete minimal valid files with the Write tool.
- **ATOMIC design** — atoms → molecules → organisms → pages; no skipping levels.
- **Domain-driven** — all finance logic under `domain/finance/`; UI under `components/`; infra under `lib/`.
- **Fully typed** — zero `any`, zero `// TODO`, zero `// ... rest of code`, zero placeholders.
- **SOLID** — selectors are pure single-responsibility; components take typed props, no side effects in render.
- **Edit rule** — when editing existing files, use the `edit` tool for precise replacements, never paste whole files.
- **Circuit breaker** — if the same error persists after 3 fix attempts, stop and report.
- **Commit discipline** — small scoped conventional commits after each verified-working unit; never `git push` (manual step).

---

## 12. Out of Scope (explicit)

- Backend / API / database (frontend-only; mock data).
- Authentication / user accounts.
- Real bank integrations (Plaid, etc.).
- Transaction add/edit UI (read-only dashboard).
- Multiple routes beyond `/` (reserved, not built).
- Dark mode (light theme only for v1; token algorithm hook reserved).
- Tests (scaffold is a learning project; manual verify via `pnpm build` + dev visual check). If added later, Vitest + React Testing Library for selectors.
