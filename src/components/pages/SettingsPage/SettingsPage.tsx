'use client';


import { PageHeader } from '@/components/atoms/PageHeader';
import { SettingsPanel } from '@/components/organisms/SettingsPanel';

/**
 * `/settings` — display currency, starting balance, profile summary and
 * demo-data reset. No header actions; all controls live on the page.
 */
export function SettingsPage() {
  return (
    <div className="ff-stack">
      <PageHeader
        eyebrow="Workspace"
        title="Settings"
        meta="Currency, starting balance, profile and the data kept in this browser"
      />
      <SettingsPanel />
    </div>
  );
}
