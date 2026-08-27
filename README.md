# FinFlow - Personal Finance Dashboard

A modern, responsive personal finance web application built with Next.js, Ant Design, and Recharts. Tracks income, expenses, budgets, and historical cash flow trends with local client-side persistence.

Live Demo: https://personal-finance-dashboard-hazel-alpha.vercel.app

---

## Features

- **Executive Dashboard:** Live KPI cards (Total Income, Total Expense, Net Savings, Savings Rate), grouped monthly cash flow bars, expense category donut breakdown, cumulative balance area trend, and recent transaction summaries.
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

- Node.js (>= 20.0.0)
- pnpm (>= 9.0.0)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/mmy-lana/finflow.git
   cd finflow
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

---

## Project Structure

```
src/
├── app/                  # Next.js App Router layouts and route handlers
│   └── (app)/            # Authenticated route group with shared application shell
├── components/           # UI components organized via Atomic Design
│   ├── atoms/            # Base visual elements (BrandLogo, CurrencyText, DeltaTag)
│   ├── molecules/        # Composed widgets (KpiCard, ChartCard, TransactionForm)
│   ├── organisms/        # Complex modules (TransactionsTable, BudgetsOverview, Charts)
│   └── pages/            # Page-level compositions
├── domain/               # Core business logic, mock datasets, and pure selectors
├── lib/                  # Formatters, themes, and chart configurations
└── state/                # React Context, state reducer, and storage wrappers
```

---

## License

This project is open-source and available under the [MIT License](LICENSE).
