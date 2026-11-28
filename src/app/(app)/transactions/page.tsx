import type { Metadata } from 'next';

import { TransactionsPage } from '@/components/pages/TransactionsPage';

export const metadata: Metadata = {
  title: 'Transactions',
  description:
    'Search, filter, edit and export your FinFlow transactions with pagination and CSV download.',
  alternates: { canonical: '/transactions' },
  openGraph: {
    title: 'Transactions · FinFlow',
    description:
      'Search, filter, edit and export your FinFlow transactions with pagination and CSV download.',
    url: '/transactions',
  },
};

export default function TransactionsRoute() {
  return <TransactionsPage />;
}
