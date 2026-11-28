import type { Metadata } from 'next';

import { ReportsPage } from '@/components/pages/ReportsPage';

export const metadata: Metadata = {
  title: 'Reports',
  description:
    'Compare income, expenses and savings over preset ranges with monthly summaries and category breakdowns.',
  alternates: { canonical: '/reports' },
  openGraph: {
    title: 'Reports · FinFlow',
    description:
      'Compare income, expenses and savings over preset ranges with monthly summaries and category breakdowns.',
    url: '/reports',
  },
};

export default function ReportsRoute() {
  return <ReportsPage />;
}
