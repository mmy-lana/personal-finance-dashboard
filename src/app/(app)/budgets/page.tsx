import type { Metadata } from 'next';

import { BudgetsPage } from '@/components/pages/BudgetsPage';

export const metadata: Metadata = {
  title: 'Budgets',
  description:
    'Set monthly category budgets in FinFlow and track spending with usage percentages and over-budget alerts.',
  alternates: { canonical: '/budgets' },
  openGraph: {
    title: 'Budgets · FinFlow',
    description:
      'Set monthly category budgets in FinFlow and track spending with usage percentages and over-budget alerts.',
    url: '/budgets',
  },
};

export default function BudgetsRoute() {
  return <BudgetsPage />;
}
