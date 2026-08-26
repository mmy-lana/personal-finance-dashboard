'use client';

import { Flex } from 'antd';

import { SettingsPanel } from '@/components/organisms/SettingsPanel';

/**
 * `/settings` — display currency, starting balance, profile summary and
 * demo-data reset. No header actions; all controls live on the page.
 */
export function SettingsPage() {
  return (
    <Flex vertical gap={24}>
      <SettingsPanel />
    </Flex>
  );
}
