import type { Metadata } from 'next';

import { SettingsPage } from '@/components/pages/SettingsPage';

export const metadata: Metadata = {
  title: 'Settings',
  description:
    'Choose the display currency, edit the starting balance and reset the FinFlow demo data.',
  alternates: { canonical: '/settings' },
  openGraph: {
    title: 'Settings · FinFlow',
    description:
      'Choose the display currency, edit the starting balance and reset the FinFlow demo data.',
    url: '/settings',
  },
};

export default function SettingsRoute() {
  return <SettingsPage />;
}
