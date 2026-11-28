# FinFlow - Personal Finance Dashboard

A modern, responsive personal finance web application built with Next.js, Ant Design, and Recharts. Tracks income, expenses, budgets, and historical cash flow trends with local client-side persistence.

Live Demo: https://personal-finance-dashboard-hazel-alpha.vercel.app

---

## Features

- **Statement Overview:** One hairline-divided KPI band (income, expense, net, savings rate), grouped monthly cash flow bars, expense category donut breakdown, cumulative balance trend, and the latest ledger entries.
- **Transactions Management:** Searchable and filterable transaction ledger with multi-category selection, account type filters, status tags, pagination, CSV export, and full CRUD operations via modal/drawer forms.
- **Budget Tracking:** Monthly category spending targets with visual progress indicators, usage percentages, and over-budget threshold alerts.
- **Financial Reports:** Custom and preset date range analysis (This Month, Last 3 Months, This Year, Last 12 Months) with dynamic chart reflow and tabular monthly breakdown.
- **Settings & Localization:** Real-time multi-currency formatting (USD, EUR, GBP, JPY), configurable starting balance, and demo data state reset.
- **Persistence & Architecture:** Client-side state managed with React Context and `useReducer`, persisted in `localStorage` with SSR hydration guards, structured following Atomic Design principles and pure domain selectors.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **UI Component Library:** Ant Design (antd v5)
- **Data Visualization:** Recharts
- **Date Utilities:** Day.js
- **Package Manager:** pnpm

---

## Getting Started

### Prerequisites

- Node.js (>= 20.9.0)
- pnpm (>= 11.0.0)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/mmy-lana/personal-finance-dashboard.git
   cd personal-finance-dashboard
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Run the development server:
   ```bash
   pnpm dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

- `pnpm dev`: Starts the local development server with Turbopack.
- `pnpm build`: Creates an optimized production build.
- `pnpm start`: Runs the compiled production build.
- `pnpm lint`: Runs ESLint checks across the codebase.
- `pnpm typecheck`: Type-checks the project without emitting (`tsc --noEmit`).
- `pnpm contrast`: Measures every documented colour pair and fails below the WCAG AA bar.

---

## Design System

The interface is styled as a **printed bank statement**: an ink navigation rail, a
bone-cool canvas, white sheets divided by hairlines, serif headline figures and one
tabular figure voice. Everything below is enforced by file, not by convention.

### Colour

Tokens live in two places, and nothing in the app may use a literal colour:

| Source | Holds |
| --- | --- |
| `src/app/globals.css` (`:root`) | The CSS custom properties the stylesheet composes (`--color-*`, `--text-*`, `--space-*`, `--radius-*`). |
| `src/lib/theme/palette.ts` | The same values for TypeScript call sites (antd theme, chart series, category hues). |

- **Verdigris** (`#0F6B57`) is money in; **clay** (`#A63A26`) is money out;
  **ochre** (`#8A5A0E`) is attention; **petrol** (`#2B4C6F`) is information. There
  is no decorative brand gradient and no second accent hue.
- The ink ramp is green-shifted (`#0B1210` → `#5C6B63`), so neutrals sit in the same
  temperature as the semantic colours instead of reading as generic grey.
- Category hues (`CATEGORY_COLORS`) are drawn from the same muted family; a chart
  never falls back to a stock palette swatch.

`pnpm contrast` is the gate: it parses the `:root` block and the `CATEGORY_COLORS`
literal, alpha-composites translucent inks over their surface, and checks 61 pairs
against WCAG 2.2 AA — 4.5:1 for all text (including 12px labels and axis ticks) and
3:1 for control boundaries and indicators. The measured worst cases are:

| Pair | Ratio | Bar |
| --- | --- | --- |
| `ink-500` on `canvas` (lowest text) | 5.04:1 | 4.5:1 |
| `rule-strong` on `canvas` (lowest UI) | 3.18:1 | 3:1 |
| `Other Expense` / `Other Income` swatch on `paper` (lowest category) | 5.62:1 | 3:1 |
| `focus-on-rail` on `rail` (focus ring on the ink rail) | 11.79:1 | 3:1 |

### Type

Two self-hosted families via `next/font` (no runtime font CDN, matching the
`font-src 'self'` CSP): **Newsreader** for titles and headline figures
(`--font-display`), **Instrument Sans** for UI and body copy (`--font-sans`).

Exactly seven sizes render anywhere in the app — measured, not asserted:

| Token | Size | Where |
| --- | --- | --- |
| `--text-xs` | 12px | captions, small-caps labels, legend shares, status |
| `--text-sm` | 13px | table cells, amounts, meta lines |
| `--text-base` | 14px | body copy, controls |
| `--text-md` | 16px | card titles, profile name, monogram |
| `--text-lg` | 20px | wordmark, donut total |
| `--text-xl` | 26px | KPI figures |
| `--text-display` | 34px | the page `h1` |

Weights are limited to 400 / 500 / 600. Three tracking values are used and no
others: `--tracking-tight` on headings and figures, `--tracking-label` on small-caps
labels and table heads, `--tracking-caps` on reserved display caps.

### Layout

- Every route opens with `PageHeader`: an eyebrow, a **visible** `h1` (serif 34px),
  one meta line, and that page's own controls on the right. Pages never put their
  filters in the application bar.
- The header and the content share one measure (`--content-max: 1400px`) and one
  responsive gutter (16 / 24 / 32px), so the brand mark, the page title and every
  card edge sit on the same left rule at 390, 768, 1024, 1440 and 1920px.
- The navigation rail appears from `lg` (1024px) and is a drawer below it, so a
  tablet keeps its width for figures; the rail collapses to icons from the header.
- KPI figures are one statement band — a single surface divided by hairlines, at one
  figure size — rather than four competing cards. Radii stay at 2 / 3 / 4px.
- Spacing is a 4px grid (`--space-1` … `--space-14`); `DocumentCard` is the only card
  chrome, so header and body padding come from props instead of a cascade fight.

### Verification

```bash
pnpm typecheck && pnpm lint && pnpm contrast && pnpm build
```

The shipped build is then checked in a real browser over five routes × four
viewports (320 / 390 / 768 / 1440): zero axe violations, zero console errors, no
horizontal overflow, one visible `h1` per route, and the seven-size scale above.

---

## Project Structure

```
src/
├── app/                  # Next.js App Router layouts and route handlers
│   └── (app)/            # App-shell route group with shared application shell
├── components/           # UI components organized via Atomic Design
│   ├── atoms/            # Base visual elements (BrandLogo, CurrencyText, PageHeader)
│   ├── molecules/        # Composed widgets (KpiCard, ChartCard, DocumentCard, TransactionForm)
│   ├── organisms/        # Complex modules (TransactionsTable, BudgetsOverview, Charts)
│   └── pages/            # Page-level compositions
├── domain/               # Core business logic, mock datasets, and pure selectors
├── lib/                  # Formatters, themes, and chart configurations
└── state/                # React Context, state reducer, and storage wrappers
```

---

## License

This project is open-source and available under the [MIT License](LICENSE).

### Third-Party Notices

- **Newsreader** and **Instrument Sans:** self-hosted via `next/font` and licensed under the [SIL Open Font License 1.1](https://openfontlicense.org/). Built artifacts embed their font files (`.next/static/media/*.woff2`); if you redistribute those builds, retain the OFL license text and notice alongside the font files.
