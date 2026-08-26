# PLAN.md — v2: Defect Fixes & Feature Expansion (FinFlow)

> **Status:** This section supersedes the v1 plan for all ongoing work. The original v1 build plan is preserved **verbatim** in *Appendix A — Original v1 Build Plan* below the `---` divider. v1 is **complete** (12 commits on `main`, `pnpm build` + `pnpm lint` green).
>
> **Working dir:** `/Users/hikari/lana/project-learning-2026/finflow`
> **Stack (as-built):** Next.js 16.3.2 (App Router) · React 19.2 · Ant Design 5.29.3 · Recharts 3.10 · dayjs 1.11 · TypeScript 5 · pnpm 11.22 (exclusively).
> **Non-negotiables:** zero `any`, zero `// TODO`, zero `// ... rest of code`, zero placeholders; `pnpm lint` and `pnpm build` must finish with **zero errors**; ATOMIC + domain-driven folder discipline; `BRAND`/`themeConfig`/selectors stay the single sources of truth; never `touch` JSON/YAML configs.

---

## v2.0 Scope Summary

1. **Defect fixes** — `CategoryDonut` layout squish + clipped legend; `BalanceTrendChart` / `IncomeExpenseChart` X-axis tick overlap on small screens; tooltip/axis currency formatting.
2. **State layer** — React Context + `useReducer` finance store with localStorage persistence (SSR-safe), replacing direct `MOCK_TRANSACTIONS` imports in pages.
3. **Add/Edit Transaction** — antd `Form` inside a responsive `Modal`/`Drawer`; dispatches add/update/delete; KPIs/charts/trend auto-recompute via selectors.
4. **Interactive transactions table** — search, facet filters (category/account/type/status), antd pagination, CSV export, row edit/delete.
5. **Sub-routes** — `/transactions`, `/budgets`, `/reports`, `/settings` as real App Router routes in a `(app)` route group sharing one `AppShell`.
6. **Currency/starting-balance config** — Settings page drives runtime currency formatting + balance-trend seed.

## v2.1 Current-State Audit (grounded in actual files)

| File | Current behavior | Defect / gap | Required change |
|---|---|---|---|
| `src/components/organisms/CategoryDonut/CategoryDonut.tsx` (L32-47) | Bare `<PieChart>` (no `ResponsiveContainer`, no width/height) inside a `position: relative` flex div; legend rendered as an unbounded flex column (`flex: '1 1 200px'`) mapping all 10 expense `CategoryLegendItem`s. ChartCard's `ResponsiveContainer` (in `ChartCard.tsx` L47) wraps the **outer flex div**, not the chart. | Donut squishes to ~0 width; legend overflows the card on ≤ md and "Food & Dining" label clips. | Wrap `<PieChart>` in its own `<ResponsiveContainer width="100%" height={donutHeight}>`; bound the legend column with `maxHeight: donutHeight, overflowY: 'auto'`; stack vertically (`flexDirection: 'column'`) on `< md`. |
| `src/components/organisms/BalanceTrendChart/BalanceTrendChart.tsx` (L37-41) | `XAxis interval={screens.sm === true ? 0 : 'preserveStartEnd'}`. | `interval:0` forces **every** month tick at ≥ sm → 12 labels collide on tablet/narrow-laptop chart widths. | Replace with `interval="preserveStartEnd"` + `minTickGap={20}` (recharts auto-thins overlaps); centralize via a `buildAxisTickProps()` helper. |
| `src/components/organisms/IncomeExpenseChart/IncomeExpenseChart.tsx` (L42-46) | Same `interval` pattern as above. | Same overlap on 12-month × 2-bar layout. | Same fix; reuse `buildAxisTickProps()`. |
| `src/lib/chart/CustomTooltip.tsx` | Already formats currency via `formatCurrency`. | None (functionally correct). | No change required; confirm after currency goes dynamic (see v2.6 Settings). |
| `src/components/organisms/RecentTransactionsTable/RecentTransactionsTable.tsx` | `pagination={false}`; receives a pre-sliced 10-row array from `DashboardPage`; no search/filters/actions. | Not interactive; cannot serve `/transactions`. | Promote to a `TransactionsTable` organism with `variant: 'summary' | 'full'` (see v2.6); dashboard keeps `variant="summary"`. |
| `src/components/organisms/AppSider/AppSider.tsx` (L26-48) | `NAV_ITEMS` are plain `{key,label}`; `selectedKeys={['dashboard']}` is hardcoded; `onSelect` only closes the mobile drawer — **no navigation**. | Reserved routes never wired; active state is fake. | Convert item `label` to `next/link` `Link`; derive `selectedKeys` from `usePathname()`; close drawer on select. |
| `src/components/organisms/AppShell/AppShell.tsx` | Each page mounts its own `AppShell` (DashboardPage wraps itself). | Sider collapse + mobile-drawer state lost on route change; `actionsSlot` is page-local. | Lift `AppShell` into a route-group `layout.tsx`; introduce `HeaderActionsContext` so each page sets its own header actions. |
| `src/components/pages/DashboardPage/DashboardPage.tsx` (L27-48) | `buildViewModel(period)` imports `MOCK_TRANSACTIONS` + `STARTING_BALANCE` directly; owns `period` state. | No dynamic state; add/edit can't reflow. | Consume `useDashboardViewModel(period)` from the finance context; keep `period` page-local; set header actions via `useHeaderActions`. |
| `src/domain/finance/mock/transactions.mock.ts` | 124 deterministic rows, `STARTING_BALANCE = 8200`. | Becomes the **seed** for the store, not a direct import. | Unchanged; consumed only by the provider's initial reducer state. |
| Domain selectors (`computeMonthlySummaries`, `computeKpis`, `computeBalanceTrend`, `computeCategoryBreakdown`, `getRecentTransactions`, `filterTransactionsByPeriod`) | Pure, typed, single-responsibility. | None. | Reused as-is by the context-derived hooks; add `computeBudgetVsActual`, `filterTransactionsByDateRange`, `filterTransactions` (search+facets). |
| `src/lib/format/formatCurrency.ts` | Module-level `CURRENCY_CODE`/`CURRENCY_LOCALE` constants; cache keyed by `decimals`. | Static currency — Settings selector can't reformat. | Add optional `currency` + `locale` params (default = current USD) so all existing call sites stay unchanged; key cache by `currency:decimals:locale`. |

## v2.2 Key Decisions

1. **No new dependencies.** Every v2 feature is expressible with `antd` + `recharts` + `dayjs` + `next` + `react` already installed. CSV export is a zero-dep `Blob` download; state is React Context; routing is App Router. → No `pnpm add` step.
2. **State = React Context + `useReducer`** (not zustand). The brief mandates it; it keeps the dependency surface at zero and the selectors (already pure) become the recompute engine via `useMemo`.
3. **Persistence = localStorage, YES.** Frontend-only app, no backend → user-added/edited transactions must survive reload. SSR-safety: the provider seeds initial state from `MOCK_TRANSACTIONS` + `STARTING_BALANCE` (deterministic) so server and first client render are byte-identical (no hydration mismatch); a `useEffect` on mount hydrates from `localStorage` and flips `hydrated: true`; subsequent mutations persist in a `useEffect`.
4. **Routing = real App Router routes in a `(app)` route group**, NOT view-switching. Justification: native URLs/shareable, browser back/forward, `usePathname()` drives active menu for free, code-splitting per route, and the route-group `layout.tsx` mounts `AppShell` + `FinanceProvider` once so sider-collapse/drawer state persists across navigation. View-switching would lose URL identity and back-button semantics.
5. **Currency = dynamic via context; `formatCurrency` gains optional params** (additive, zero breakage). Existing module-level USD defaults remain; context-bound `formatCurrency(value, decimals, currency, locale)` reformats everywhere when Settings changes currency.
6. **CSV export = zero-dependency `Blob`.** ~35 lines, no papaparse; sufficient for a single-resource CSV; includes UTF-8 BOM for Excel and RFC-style quoting.
7. **Table evolution = rename + `variant` prop**, not a parallel organism. One codepath, DRY, honors the brief's "make RecentTransactionsTable interactive" intent while keeping the dashboard summary.

## v2.3 Dependencies & Install Commands

**No new runtime or dev dependencies.** Verify the lockfile is current after wiring (no install needed unless `pnpm install` reports drift):

```bash
pnpm install --frozen-lockfile   # confirm node_modules matches pnpm-lock.yaml
pnpm lint                        # eslint (flat config eslint.config.mjs)
pnpm build                       # next build (Next 16)
pnpm dev                         # smoke on http://localhost:3000
```

If during implementation a clearly-justified dependency is proposed, **STOP** and add it here first (never silently `pnpm add`).

## v2.4 State Management Design

**Location:** `src/state/finance/` (new top-level layer — cross-cutting client state; not domain logic, not UI).

**Files**
- `src/state/finance/FinanceContext.tsx` — `'use client'` provider + `useFinance()` consumer hook.
- `src/state/finance/FinanceContext.types.ts` — `FinanceState`, `FinanceAction`, `FinanceContextValue`, `CurrencyCode`.
- `src/state/finance/reducer.ts` — pure reducer (no side effects).
- `src/state/finance/storage.ts` — `loadFinanceState()` / `saveFinanceState()` (localStorage, versioned key, SSR-guarded).
- `src/state/finance/useDashboardViewModel.ts` — derived selector hook (reuses domain selectors).

**State shape**
```ts
interface FinanceState {
  transactions: Transaction[];     // seeded from MOCK_TRANSACTIONS; fully dynamic afterward
  startingBalance: number;          // seeded from STARTING_BALANCE
  currency: CurrencyCode;           // 'USD' | 'EUR' | 'GBP' | 'JPY' (default 'USD')
  budgets: Budget[];                // seeded from DEFAULT_BUDGETS
  hydrated: boolean;                // false until localStorage applied (post-mount)
}
```
- **Dynamic fields** (mutable via actions): `transactions`, `startingBalance`, `currency`, `budgets`.
- **Static/derived** (never stored): KPIs, summaries, breakdown, balance trend, budget-vs-actual — all recomputed by selectors in `useMemo`.

**Actions**
```ts
type FinanceAction =
  | { type: 'HYDRATE'; payload: Partial<FinanceState> }
  | { type: 'ADD_TRANSACTION'; payload: Transaction }
  | { type: 'UPDATE_TRANSACTION'; payload: Transaction }
  | { type: 'DELETE_TRANSACTION'; payload: { id: string } }
  | { type: 'SET_STARTING_BALANCE'; payload: number }
  | { type: 'SET_CURRENCY'; payload: CurrencyCode }
  | { type: 'SET_BUDGET'; payload: { category: ExpenseCategory; monthlyLimit: number } }
  | { type: 'RESET_TO_MOCK' };
```
- `ADD_TRANSACTION` generates `id` via `crypto.randomUUID()` (client-only; safe — provider is `'use client'`) and prepends; `date` is `YYYY-MM-DD`.
- `RESET_TO_MOCK` restores `MOCK_TRANSACTIONS` + `STARTING_BALANCE` + `DEFAULT_BUDGETS` + `'USD'` (used by a Settings "Reset demo data" button).

**Persistence**
- Key: `finflow.finance.v1` (versioned; bump suffix on schema change → stale keys ignored).
- Stored value: `{ transactions, startingBalance, currency, budgets }` (never `hydrated`).
- `loadFinanceState()` returns `null` on SSR / missing / parse error → provider seeds from mock.
- `saveFinanceState(state)` runs in a `useEffect` **only when `hydrated === true`** (prevents overwriting stored data with the seed before hydration).

**Context value (consumed by pages)**
```ts
interface FinanceContextValue extends FinanceState {
  addTransaction: (input: Omit<Transaction, 'id'>) => void;
  updateTransaction: (txn: Transaction) => void;
  deleteTransaction: (id: string) => void;
  setStartingBalance: (n: number) => void;
  setCurrency: (c: CurrencyCode) => void;
  setBudget: (category: ExpenseCategory, monthlyLimit: number) => void;
  resetToMock: () => void;
  formatCurrency: (value: number, decimals?: number) => string; // bound to state.currency
}
```

**Selector recompute** — `useDashboardViewModel(period: PeriodPreset)`:
```ts
const { transactions, startingBalance } = useFinance();
return useMemo(() => {
  const scoped = filterTransactionsByPeriod(transactions, period);
  const summaries = computeMonthlySummaries(scoped);
  const currentMonth = summaries.at(-1)?.month ?? '';
  return {
    summaries,
    expenseBreakdown: computeCategoryBreakdown(scoped, 'expense'),
    balanceTrend: computeBalanceTrend(summaries, startingBalance),
    kpis: computeKpis(summaries, currentMonth),
    recent: getRecentTransactions(scoped, 10),
  } satisfies DashboardViewModel;
}, [transactions, startingBalance, period]);
```
Reports/Budgets pages call the granular selectors directly in their own `useMemo` (date-range / month scoped).

## v2.5 Defect Fix Design

### A. CategoryDonut (`src/components/organisms/CategoryDonut/CategoryDonut.tsx`)
- Compute `donutHeight = screens.md ? 280 : 240`.
- Render the chart column as:
  ```tsx
  <div style={{ position: 'relative', width: '100%', height: donutHeight, flex: '1 1 240px', minWidth: 240 }}>
    <ResponsiveContainer width="100%" height={donutHeight}>
      <PieChart> ... <Pie {...DONUT_PROPS} /> ... <Tooltip content={renderTooltip} /> </PieChart>
    </ResponsiveContainer>
    <CenteredTotalOverlay total={total} />   // existing absolute overlay, unchanged
  </div>
  ```
- Render the legend column with a bounded, scrollable region:
  ```tsx
  <div style={{ flex: '1 1 200px', minWidth: 200, maxHeight: donutHeight, overflowY: 'auto', paddingRight: 4 }}>
    {breakdown.map(...)}
  </div>
  ```
- Switch the outer flex to vertical stack below `md`: `flexDirection: screens.md ? 'row' : 'column'`, and on mobile give the legend `maxHeight: 'none'` (it sits below the donut at natural height).
- Reuse `DONUT_PROPS` from `src/lib/chart/chartTheme.ts` (already defines `innerRadius/outerRadius/paddingAngle/strokeWidth`) — remove the inline duplicates in CategoryDonut.
- **Verify:** `pnpm dev` → `/` → 12M → donut fills the card width, all 10 categories visible without clip; resize to 375px → donut + scrollable legend stack cleanly.

### B. Axis tick helper (`src/lib/chart/chartTheme.ts`)
Add a shared helper so IncomeExpense + BalanceTrend stay consistent:
```ts
export function buildAxisTickProps(dataLength: number, isDesktop: boolean) {
  return {
    interval: 'preserveStartEnd' as const,
    minTickGap: isDesktop ? 8 : 24,
    angle: isDesktop ? undefined : (dataLength > 6 ? -25 : undefined),
    textAnchor: isDesktop ? undefined : 'end',
  } as const;
}
```
- `minTickGap` lets recharts auto-hide colliding ticks (no manual `interval:0`).
- On `< md` with >6 points, ticks angle `-25°` (needs `+16px` bottom margin on the chart `margin`).

### C. BalanceTrendChart (`src/components/organisms/BalanceTrendChart/BalanceTrendChart.tsx`)
- Replace the `XAxis` `interval` prop with `{...buildAxisTickProps(points.length, screens.md === true)}`.
- When angled (mobile + >6 pts), set `margin={{ top: 8, right: 8, left: 0, bottom: 20 }}`.
- Y-axis already uses `axisTickCurrency`; **after currency goes dynamic**, swap to `useChartFormatters().axisCurrency` (see v2.6 Settings).
- Tooltip already currency-formatted — unchanged.

### D. IncomeExpenseChart (`src/components/organisms/IncomeExpenseChart/IncomeExpenseChart.tsx`)
- Same `XAxis` swap via `buildAxisTickProps(summaries.length, screens.md === true)`.
- Same dynamic-currency formatter swap when Settings ships.

### E. ChartCard (`src/components/molecules/ChartCard/ChartCard.tsx`)
- **No API change.** Its `ResponsiveContainer` wrapping is correct for the bar/area charts (single chart child). Only the donut needed its own inner `ResponsiveContainer` (handled in A). `styles.body.paddingTop: 8` already set — no edit.

## v2.6 Feature-by-Feature Design

### A. Transaction Form — molecule + organism
- **Molecule** `src/components/molecules/TransactionForm/TransactionForm.tsx` (`index.ts` barrel)
  - Props: `{ form: FormInstance<TransactionDraft>; onCancel: () => void; onSubmit: () => void; submitLabel: string }`.
  - Fields (antd `Form.Item` + `rules`, zero `any`):
    - `date` — `DatePicker` (dayjs), `rules: [{ required: true }]`, transform to `YYYY-MM-DD` on finish.
    - `description` — `Input`, `required`, max 80.
    - `type` — `Segmented<TxnType>` (Income/Expense), `required`; drives category options.
    - `category` — `Select`, options from `EXPENSE_CATEGORIES`/`INCOME_CATEGORIES` filtered by `type`; `required`.
    - `amount` — `InputNumber` min `0`, step `0.01`, `prefix={CURRENCY_SYMBOL}`, `required`; `parser` rounds to 2 decimals.
    - `account` — `Select` over `ACCOUNTS`, `required`.
    - `status` — `Select<TxnStatus>` (Completed/Pending/Failed), `required`.
  - Validation: `amount > 0`; on `type` change, reset `category` if invalid for the new type.
- **Organism** `src/components/organisms/TransactionFormModal/TransactionFormModal.tsx` (`index.ts`)
  - Props: `{ open: boolean; mode: 'create' | 'edit'; initialValues?: Transaction; onOpenChange: (open: boolean) => void; onSubmitSuccess: () => void }`.
  - Reads `useFinance()` → dispatches `ADD_TRANSACTION` / `UPDATE_TRANSACTION`.
  - Responsive shell: `Grid.useBreakpoint()`; `isMobile` → `Drawer` (placement `right`, full height, width `min(380, 92vw)`); else → `Modal` (width 480, centered, `destroyOnClose`).
  - Uses `App.useApp()` from the `AntdApp` context for `message.success` on submit.
  - ID generation on create: `crypto.randomUUID()` (dispatch carries the new `id`).
- **Trigger** — a `Button` "Add Transaction" (primary, `PlusOutlined`) rendered in the header actions of `/transactions` (and optionally `/` dashboard) via `useHeaderActions`.

### B. Interactive Table — rename + variant
- **Rename** `src/components/organisms/RecentTransactionsTable/` → `src/components/organisms/TransactionsTable/` (`TransactionsTable.tsx`, `TransactionsTable.columns.tsx`, `index.ts`). Update barrel `src/components/organisms/index.ts` (if present) and `DashboardPage` import.
- **Props:**
  ```ts
  interface TransactionsTableProps {
    transactions: Transaction[];
    variant: 'summary' | 'full';
    onEdit?: (txn: Transaction) => void;   // full only
    onDelete?: (id: string) => void;        // full only
    pageSize?: number;                       // default 10 (summary) / 25 (full)
  }
  ```
- **`variant="summary"` (dashboard):** no toolbar, no pagination controls, `pageSize` rows, title "Recent Transactions", `scroll.x` responsive (existing logic in `buildTransactionColumns` retained).
- **`variant="full"` (`/transactions`):**
  - Toolbar (`Card` `extra` + a row above the table): `Input.Search` (description contains, case-insensitive), `Select` category (multi-select `mode="multiple"`), `Select` account, `Segmented` type (All/Income/Expense), `Tag.CheckableTag` group for status (Completed/Pending/Failed), "Clear" button, "Export CSV" `Button`, "Add" `Button`.
  - Filtering: new selector `filterTransactions(txns, { search, categories, accounts, type, statuses })` (pure, in `src/domain/finance/selectors/filterTransactions.ts`) → memoized client-side; result feeds `Table`.
  - Pagination: antd `Table` `pagination={{ pageSize, showSizeChanger, showTotal, size: 'small' }}`; `pageSize` options `[10,25,50]`.
  - Row actions column (`fixed: 'right'`, width 96): `Edit`/`Delete` `Button` icons → call `onEdit`/`onDelete`; delete confirms via `Modal.confirm` (App context).
  - Mobile (`< md`): hide Account + Type columns (already in `buildTransactionColumns` via flags), keep Category color dot, toolbar wraps to a `Space wrap`, filters collapse behind a "Filters" `Popover` to save vertical space.

### C. CSV Export — zero-dependency helper
- **File:** `src/lib/csv/exportTransactionsCsv.ts`
- **API:** `exportTransactionsCsv(transactions: readonly Transaction[], fileName = 'finflow-transactions.csv'): void`.
- **Implementation:** build header row from `Transaction` keys; each field RFC-4180-escaped (wrap in `"`, double inner `"`); join with `\r\n`; prepend `\uFEFF` BOM; `new Blob([csv], { type: 'text/csv;charset=utf-8;' })`; `URL.createObjectURL` → temporary `<a download={fileName}>` → click → `URL.revokeObjectURL`. Guard `typeof document === 'undefined'` (no-op on SSR).
- **Justification:** ~35 lines, no dependency, single-resource export; papaparse would be over-engineering for one CSV shape.

### D. Budgets
- **Type** `src/domain/finance/types/budget.types.ts`:
  ```ts
  interface Budget { category: ExpenseCategory; monthlyLimit: number; }
  interface BudgetVsActual { category: ExpenseCategory; budgeted: number; actual: number; remaining: number; pct: number; color: string; }
  ```
  Re-export from `src/domain/finance/types/index.ts`.
- **Mock** `src/domain/finance/mock/budgets.mock.ts` → `DEFAULT_BUDGETS: Budget[]` (one per `EXPENSE_CATEGORIES`, plausible monthly limits: Housing 2300, Food & Dining 450, …). Re-export from `src/domain/finance/mock/index.ts`.
- **Selector** `src/domain/finance/selectors/computeBudgetVsActual.ts`:
  `computeBudgetVsActual(txns, budgets, month: string): BudgetVsActual[]` — for the given `YYYY-MM`, sum cleared expenses per category, compute `remaining = budgeted - actual` and `pct = actual / budgeted` (0..1+), attach `color` from `getCategoryColor`. Sort by `pct` desc. Re-export from selectors barrel.
- **Molecule** `src/components/molecules/BudgetProgressItem/BudgetProgressItem.tsx` — row: category dot + label, `Progress` (antd, `percent = round(pct*100)` capped 100 for bar, `status = pct>1?'exception':pct>0.9?'active':'success'`), `CurrencyText` for budgeted/actual/remaining.
- **Organism** `src/components/organisms/BudgetsOverview/BudgetsOverview.tsx` — `Card` titled "Monthly Budgets" with a `Select`/`DatePicker` (month picker, `picker="month"`) defaulting to the dataset's latest month; renders `BudgetsOverview` list of `BudgetProgressItem`; shows a summary footer (total budgeted, total spent, total remaining) via `CurrencyText`.
- **Page** `src/components/pages/BudgetsPage/BudgetsPage.tsx` → reads `useFinance().transactions` + `.budgets`, holds `month` state, calls `computeBudgetVsActual` in `useMemo`. Sets header actions = month picker via `useHeaderActions`.

### E. Reports
- **Selector** `src/domain/finance/selectors/filterTransactionsByDateRange.ts`:
  `filterTransactionsByDateRange(txns, range: [Dayjs, Dayjs]): Transaction[]` — inclusive on both ends, compares `dayjs(txn.date)`. Re-export from selectors barrel.
- **Molecule** `src/components/molecules/DateRangeFilter/DateRangeFilter.tsx` — antd `DatePicker.RangePicker` wrapper; presets (This Month, Last 3 Months, This Year, Custom); emits `[Dayjs, Dayjs] | null`.
- **Organism** `src/components/organisms/ReportsSummary/ReportsSummary.tsx` — reuses `IncomeExpenseChart` + `CategoryDonut` + `BalanceTrendChart` fed by the range-scoped slice; adds a `Table` summary (per-month rows: income, expense, net, savings rate) using `computeMonthlySummaries`.
- **Page** `src/components/pages/ReportsPage/ReportsPage.tsx` — `useFinance().transactions` + `startingBalance`; default range = [dataset latest − 11 months, dataset latest]; `useMemo` → `filterTransactionsByDateRange` → selectors. Header actions = `DateRangeFilter` via `useHeaderActions`.

### F. Settings
- **Constant** `src/domain/finance/constants/currencies.ts`:
  ```ts
  type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'JPY';
  interface CurrencyConfig { code: string; locale: string; symbol: string; label: string; }
  const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
    USD: { code: 'USD', locale: 'en-US', symbol: '$', label: 'US Dollar' },
    EUR: { code: 'EUR', locale: 'de-DE', symbol: '€', label: 'Euro' },
    GBP: { code: 'GBP', locale: 'en-GB', symbol: '£', label: 'British Pound' },
    JPY: { code: 'JPY', locale: 'ja-JP', symbol: '¥', label: 'Japanese Yen' },
  };
  ```
  Re-export `CurrencyCode` from `src/domain/finance/types/index.ts`.
- **Format extension** `src/lib/format/formatCurrency.ts`:
  `formatCurrency(value, decimals = 2, currency = CURRENCY_CODE, locale = CURRENCY_LOCALE)`; cache key `:${currency}:${locale}:${decimals}`. All existing call sites unchanged.
- **Chart formatters hook** `src/lib/chart/useChartFormatters.ts` (`'use client'`): returns `{ axisCurrency, tooltipCurrency }` bound to `useFinance().currency` (uses `CURRENCIES[code].locale` + compact rules from existing `axisTickCurrency`). Consumed by `IncomeExpenseChart`, `BalanceTrendChart`, `CategoryDonut` tooltip, `CustomTooltip`.
- **Organism** `src/components/organisms/SettingsPanel/SettingsPanel.tsx` — `Card` sections:
  - **Currency** — `Select<CurrencyCode>` over `CURRENCIES` → `useFinance().setCurrency`.
  - **Starting balance** — `InputNumber` → `setStartingBalance` (re-seeds balance trend immediately).
  - **Profile** — static summary (name "Alex Morgan", avatar, currency) — read-only, sourced from `AppHeader`-equivalent constants.
  - **Data** — "Reset demo data" `Button` (danger) → `resetToMock()` with `Modal.confirm`.
- **Page** `src/components/pages/SettingsPage/SettingsPage.tsx` → renders `SettingsPanel`; no header actions (or a "Reset" shortcut).

### G. Header Actions wiring
- **Context** `src/state/ui/HeaderActionsContext.tsx` (`'use client'`):
  ```ts
  const HeaderActionsContext = createContext<{ actions: ReactNode; setActions: (n: ReactNode) => void }>(...);
  export const HeaderActionsProvider = ({ children }) => { const [actions, setActions] = useState<ReactNode>(null); ... };
  export const useHeaderActions = (actions: ReactNode) => {
    const { setActions } = useContext(HeaderActionsContext);
    useEffect(() => { setActions(actions); return () => setActions(null); }, [actions, setActions]);
  };
  ```
- `AppShell` reads `useHeaderActionsContext().actions` and passes to `AppHeader.actionsSlot` (replacing the prop).

## v2.7 Routing & Shell Wiring

**Route group** `src/app/(app)/` — the `(app)` segment is parenthesized → does **not** appear in URLs; its `layout.tsx` mounts the shared shell + provider exactly once.

```
src/app/
  layout.tsx                 # existing root (html/body, Providers, Inter font)
  providers.tsx              # existing (AntdRegistry + ConfigProvider + AntdApp)
  globals.css
  (app)/
    layout.tsx               # NEW: <HeaderActionsProvider><FinanceProvider><AppShell>{children}</AppShell></FinanceProvider></HeaderActionsProvider>
    page.tsx                 # NEW: "/" → <DashboardPage/>
    transactions/page.tsx    # NEW: "/transactions" → <TransactionsPage/>
    budgets/page.tsx         # NEW: "/budgets" → <BudgetsPage/>
    reports/page.tsx         # NEW: "/reports" → <ReportsPage/>
    settings/page.tsx        # NEW: "/settings" → <SettingsPage/>
```
- The existing `src/app/page.tsx` (which returned `<DashboardPage/>`) is **moved** into `src/app/(app)/page.tsx`; remove the old root `page.tsx` (App Router forbids a route conflict at `/`).
- Each `(app)/*/page.tsx` is a thin server component by default that renders the client page component (`'use client'` lives in `src/components/pages/*`); Next allows client children in server pages.

**AppSider wiring** (`src/components/organisms/AppSider/AppSider.tsx`):
- `NAV_ITEMS` keys become route paths; `label` becomes `<Link href={path}>{name}</Link>` (antd `Menu` accepts ReactNode labels).
  ```ts
  const NAV_ITEMS = [
    { key: '/', icon: <DashboardOutlined/>, label: <Link href="/">Dashboard</Link> },
    { key: '/transactions', icon: <TransactionOutlined/>, label: <Link href="/transactions">Transactions</Link> },
    { key: '/budgets', icon: <PieChartOutlined/>, label: <Link href="/budgets">Budgets</Link> },
    { key: '/reports', icon: <LineChartOutlined/>, label: <Link href="/reports">Reports</Link> },
    { key: '/settings', icon: <SettingOutlined/>, label: <Link href="/settings">Settings</Link> },
  ];
  ```
- `selectedKeys` derived: `const pathname = usePathname(); const selectedKeys = [pathname];` (antd matches the longest key prefix; for `/` it matches exactly).
- `onClick` (Menu) closes the mobile drawer (`onMobileClose`) — `Link` still performs client navigation.
- `AppSider` becomes a client component (already `'use client'`).

**AppShell refactor** (`src/components/organisms/AppShell/AppShell.tsx`):
- Remove the `actionsSlot` prop; read actions from `useHeaderActionsContext().actions`.
- Keep the existing `Grid.useBreakpoint()` collapse/drawer logic (already correct); it now persists across routes because the shell lives in the route-group layout (single mount).
- Content `maxWidth: 1440` + `padding: 24` retained.

**Mobile drawer behavior** — unchanged mechanism: `isMobile` (< md) hides `Layout.Sider`, hamburger in `AppHeader` opens the `Drawer`; selecting any menu item navigates (`Link`) and calls `onMobileClose`.

## v2.8 Folder Tree — v2 Additions (ATOMIC + DDD)

```
src/
  app/
    (app)/                          # NEW route group (shared shell + provider)
      layout.tsx                    # NEW
      page.tsx                      # MOVED from src/app/page.tsx (dashboard "/")
      transactions/page.tsx        # NEW
      budgets/page.tsx              # NEW
      reports/page.tsx             # NEW
      settings/page.tsx            # NEW
    layout.tsx                      # unchanged
    providers.tsx                   # unchanged
    globals.css                     # unchanged
  state/                            # NEW top-level layer (client app state)
    finance/
      FinanceContext.tsx            # NEW
      FinanceContext.types.ts       # NEW
      reducer.ts                    # NEW
      storage.ts                    # NEW
      useDashboardViewModel.ts      # NEW
    ui/
      HeaderActionsContext.tsx      # NEW
  domain/finance/
    types/
      budget.types.ts               # NEW
      index.ts                      # +re-export Budget, BudgetVsActual, CurrencyCode
    selectors/
      filterTransactions.ts         # NEW (search + facets)
      filterTransactionsByDateRange.ts  # NEW
      computeBudgetVsActual.ts      # NEW
      index.ts                      # +re-export the three above
    constants/
      currencies.ts                 # NEW (CurrencyCode, CURRENCIES)
    mock/
      budgets.mock.ts               # NEW (DEFAULT_BUDGETS)
      index.ts                      # +re-export DEFAULT_BUDGETS
  lib/
    format/
      formatCurrency.ts             # EDIT: optional currency/locale params + cache key
    chart/
      chartTheme.ts                 # EDIT: +buildAxisTickProps
      useChartFormatters.ts        # NEW
    csv/
      exportTransactionsCsv.ts      # NEW
  components/
    atoms/                          # unchanged
    molecules/
      TransactionForm/             # NEW (TransactionForm.tsx + index.ts)
      BudgetProgressItem/           # NEW
      DateRangeFilter/              # NEW
    organisms/
      CategoryDonut/                # EDIT (defect fix)
      BalanceTrendChart/            # EDIT (axis fix + dynamic currency)
      IncomeExpenseChart/           # EDIT (axis fix + dynamic currency)
      AppShell/                     # EDIT (actions via context, drop actionsSlot prop)
      AppSider/                     # EDIT (Link + usePathname)
      TransactionFormModal/         # NEW
      TransactionsTable/            # RENAMED from RecentTransactionsTable/ + variant
      BudgetsOverview/              # NEW
      ReportsSummary/               # NEW
      SettingsPanel/                # NEW
    pages/
      DashboardPage/                # EDIT (consume context + header actions)
      TransactionsPage/             # NEW
      BudgetsPage/                  # NEW
      ReportsPage/                  # NEW
      SettingsPage/                 # NEW
```

## v2.9 Responsive Strategy

**Breakpoints** — antd `Grid.useBreakpoint()`: `xs <576`, `sm ≥576`, `md ≥768`, `lg ≥992`, `xl ≥1200`, `xxl ≥1600`. No custom breakpoints. `isMobile = screens.md !== true` (matches v1).

| Layout | Mobile (< md) | Desktop (≥ md / ≥ lg) |
|---|---|---|
| **Nav (AppSider)** | `Layout.Sider` hidden; left `Drawer` (260px) opened via header hamburger; selecting an item navigates (`Link`) and auto-closes the drawer; active item from `usePathname()`. | Sticky `Layout.Sider` 232px, collapsible to 80px rail; tablet (md–lg) defaults collapsed, desktop (≥ lg) defaults expanded; user toggle wins until breakpoint change (existing logic retained). |
| **Tables (TransactionsTable)** | Hide Account + Type columns; keep Date/Description/Category(dot)/Amount/Status; `scroll.x` enables horizontal swipe; toolbar wraps (`Space wrap`); facet filters collapse behind a "Filters" `Popover`; pagination shows `size="small"` controls; row-actions column `fixed: 'right'`. | All columns visible; toolbar inline (`Space`); filters inline; full pagination controls (`showSizeChanger`, `showTotal`); row actions fixed right. |
| **Forms (TransactionFormModal)** | `Drawer` from right, full height, width `min(380, 92vw)`; submit button sticky at drawer bottom (`footer`); fields stack 1-col. | `Modal` width 480, centered; `destroyOnClose`; 2-col field layout for type/category + amount/account. |
| **Charts** | Heights shrink (240px); donut stacks vertically (chart above, scrollable legend below); X-axis ticks auto-thin via `minTickGap` + angle `-25°` when >6 points; Y-axis compact currency. | Heights 280–320px; donut side-by-side (chart + legend); all X ticks shown (`minTickGap:8`); full currency on tooltips. |
| **Header actions** | Wrapped (`Space wrap`); period `Segmented`/date range shrinks; "Add" button stays visible (icon-only on xs). | Inline `Space`; full labels. |
| **KPI row** | 1 per row (`xs=24`). | 2 per row (`sm=12`) → 4 per row (`lg=6`) — unchanged from v1. |
| **Content** | `padding: 16` (tighten from 24 on `< md`); `maxWidth: 1440` retained. | `padding: 24`; `maxWidth: 1440` centered. |

## v2.10 Deploy Config Notes

Frontend-only; no env vars, no server data fetching. All pages are static-capable except `localStorage`/`window` access, which is **guard-wrapped** (`typeof window === 'undefined'` / `useEffect`-only).

**Vercel (preferred)**
- Zero-config: import the git repo → Vercel auto-detects Next.js 16 → `pnpm install` + `next build` → deploy.
- Framework preset: *Next.js*; build command `next build`; output `.next`; install `pnpm`.
- No `vercel.json` required. (If added later, never `touch` — write a complete minimal file.)

**Netlify**
- Use `@netlify/plugin-nextjs` (auto-detected for Next 16). `publish` directory: `.next` (Next runtime mode). Do **not** enable `output: 'export'` — antd's `@ant-design/nextjs-registry` SSR style extraction is more reliable under the Next runtime.
- `netlify.toml` (if created — write complete, never `touch`):
  ```toml
  [build]
    command = "pnpm build"
    publish = ".next"
  [[plugins]]
    package = "@netlify/plugin-nextjs"
  ```

**Runtime notes**
- `localStorage` persistence is client-side only; each browser/device has its own store (no sync) — acceptable for a personal demo.
- `crypto.randomUUID()` requires a secure context (localhost + `https`/Vercel previews are secure). Fallback not required for the target deploy surfaces.

## v2.11 Phased Execution Checklist (ordered, each phase = verify → commit)

> Commit discipline: after each phase's verify step passes, `git add` the scoped files and commit with the message shown. Never `git push` (manual). Keep one logical change per commit.

### Phase 0 — Defect Fixes (charts)
- [ ] `src/lib/chart/chartTheme.ts` — add `buildAxisTickProps`.
- [ ] `src/components/organisms/CategoryDonut/CategoryDonut.tsx` — inner `ResponsiveContainer` + scrollable/stacked legend + `DONUT_PROPS` reuse.
- [ ] `src/components/organisms/BalanceTrendChart/BalanceTrendChart.tsx` — `XAxis` via `buildAxisTickProps` + mobile margin.
- [ ] `src/components/organisms/IncomeExpenseChart/IncomeExpenseChart.tsx` — same `XAxis` swap.
- **Verify:** `pnpm lint && pnpm build`; `pnpm dev` → `/` → donut renders full-width with all 10 categories visible at 375px and 1440px; 12-month axes show no overlapping ticks at 768px and 1280px.
- **Commit:** `fix(chart): wrap donut in responsive container and auto-thin axis ticks`

### Phase 1 — State Foundation
- [ ] `src/state/finance/FinanceContext.types.ts`, `reducer.ts`, `storage.ts`, `FinanceContext.tsx`, `useDashboardViewModel.ts`.
- [ ] `src/app/(app)/layout.tsx` — mount `FinanceProvider` (and `HeaderActionsProvider` stub) + `AppShell`.
- [ ] `src/app/(app)/page.tsx` — move dashboard route; `src/app/page.tsx` removed.
- [ ] `src/components/pages/DashboardPage/DashboardPage.tsx` — consume `useDashboardViewModel(period)`; keep period state; set header actions via `useHeaderActions`.
- [ ] `src/components/organisms/AppShell/AppShell.tsx` — read actions from `HeaderActionsContext`; drop `actionsSlot` prop (and `AppShell.types.ts`).
- **Verify:** `pnpm lint && pnpm build`; `pnpm dev` → `/` renders identically to v1 (KPIs/charts/table); reload persists nothing yet (seed only); no hydration warning in console.
- **Commit:** `feat(state): add finance context with reducer and localStorage persistence`

### Phase 2 — Routing & Shell Wiring
- [ ] `src/components/organisms/AppSider/AppSider.tsx` — `Link` labels + `usePathname` `selectedKeys`.
- [ ] `src/state/ui/HeaderActionsContext.tsx` — provider + `useHeaderActions` hook.
- [ ] Do **not** create placeholder route files here (zero placeholders). `/transactions` `/budgets` `/reports` `/settings` route files are created only in their feature phase (3-6) alongside real page components.
- **Verify:** `pnpm lint && pnpm build`; `pnpm dev` → sider items highlight `/` correctly; collapse/drawer state survives no-op navigation.
- **Commit:** `feat(nav): wire sider to next/link with pathname-based active state`

### Phase 3 — Transactions Feature
- [ ] `src/domain/finance/selectors/filterTransactions.ts` + barrel re-export.
- [ ] `src/components/molecules/TransactionForm/` (molecule).
- [ ] `src/components/organisms/TransactionFormModal/` (organism).
- [ ] Rename `RecentTransactionsTable/` → `TransactionsTable/`; add `variant` + toolbar + pagination + row actions; update `DashboardPage` import.
- [ ] `src/lib/csv/exportTransactionsCsv.ts`.
- [ ] `src/components/pages/TransactionsPage/` + `src/app/(app)/transactions/page.tsx`.
- **Verify:** `pnpm lint && pnpm build`; `pnpm dev` → `/transactions` → search/filter/paginate/export work; "Add" opens modal → submit → row appears + dashboard KPIs/charts update; edit/delete work; reload persists (localStorage); `/` summary table still shows 10 rows.
- **Commit:** `feat(transactions): interactive table, add/edit modal, and csv export`

### Phase 4 — Budgets
- [ ] `src/domain/finance/types/budget.types.ts` + barrel; `src/domain/finance/mock/budgets.mock.ts` + barrel; `src/domain/finance/selectors/computeBudgetVsActual.ts` + barrel.
- [ ] `src/components/molecules/BudgetProgressItem/`.
- [ ] `src/components/organisms/BudgetsOverview/`.
- [ ] `src/components/pages/BudgetsPage/` + `src/app/(app)/budgets/page.tsx`.
- **Verify:** `pnpm lint && pnpm build`; `pnpm dev` → `/budgets` → month picker changes the list; progress bars reflect actual vs budgeted; overspend renders red; KPIs unaffected.
- **Commit:** `feat(budgets): monthly category budget vs actual with progress bars`

### Phase 5 — Reports
- [ ] `src/domain/finance/selectors/filterTransactionsByDateRange.ts` + barrel.
- [ ] `src/components/molecules/DateRangeFilter/`.
- [ ] `src/components/organisms/ReportsSummary/`.
- [ ] `src/components/pages/ReportsPage/` + `src/app/(app)/reports/page.tsx`.
- **Verify:** `pnpm lint && pnpm build`; `pnpm dev` → `/reports` → range presets + custom range reflow all three charts + summary table; empty range shows antd `Empty`.
- **Commit:** `feat(reports): income vs expense breakdown with date range picker`

### Phase 6 — Settings & Dynamic Currency
- [ ] `src/domain/finance/constants/currencies.ts`.
- [ ] `src/lib/format/formatCurrency.ts` — optional params + cache key.
- [ ] `src/lib/chart/useChartFormatters.ts`.
- [ ] Wire dynamic currency into `CurrencyText`, `CustomTooltip`, `IncomeExpenseChart`, `BalanceTrendChart`, `CategoryDonut`.
- [ ] `src/components/organisms/SettingsPanel/` + `src/components/pages/SettingsPage/` + `src/app/(app)/settings/page.tsx`.
- **Verify:** `pnpm lint && pnpm build`; `pnpm dev` → `/settings` → change currency → every currency on `/`, `/transactions`, `/budgets`, `/reports` reformats (symbol + grouping + decimals for JPY=0); starting-balance edit reflows `/` Balance Trend; "Reset demo data" restores mock + USD.
- **Commit:** `feat(settings): currency selector, starting balance, and reset demo data`

### Phase 7 — Final Verification
- [ ] `pnpm lint` → zero errors/warnings.
- [ ] `pnpm build` → succeeds, no type errors.
- [ ] `pnpm dev` → smoke: visit all 5 routes; add/edit/delete a transaction; export CSV; switch currency; resize 375↔1440; toggle sider; open mobile drawer.
- [ ] `git status` clean (or commit stray config via a `chore:` only if genuinely needed).
- **Commit (if any housekeeping):** `chore: finalize v2 verification`

## v2.12 Verification Commands (exact)

```bash
pnpm install --frozen-lockfile   # ensure node_modules matches lockfile
pnpm lint                        # eslint flat (eslint.config.mjs) — must exit 0
pnpm build                       # next build — must succeed, no TS errors
pnpm dev                         # http://localhost:3000 — manual smoke per Phase 7
```

**Smoke matrix (manual):**
| Route | Check |
|---|---|
| `/` | KPIs/charts/table render; period switch reflows; donut legend untruncated; axes non-overlapping. |
| `/transactions` | search + each filter narrows rows; pagination changes page; CSV export downloads a file; add/edit/delete reflow dashboard. |
| `/budgets` | month change reflows; progress bars + summary totals correct; overspend red. |
| `/reports` | range presets + custom range reflow charts + summary table; empty state on bad range. |
| `/settings` | currency change reformats everywhere; starting-balance edit reflows balance trend; reset restores mock. |
| 375px width | sider→drawer, table columns drop, form→drawer, donut stacks, axes auto-thin. |

---

## Appendix A — Original v1 Build Plan (completed; preserved verbatim)

> The content below is the original `PLAN.md` from the v1 build, unchanged. It documents the as-built v1 architecture and remains an accurate reference for the foundation this v2 plan extends. v1 is complete on `main` (12 commits).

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
