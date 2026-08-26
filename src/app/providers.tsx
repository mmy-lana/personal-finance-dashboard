'use client';

import { AntdRegistry } from '@ant-design/nextjs-registry';
import { App as AntdApp, ConfigProvider } from 'antd';
import type { ReactNode } from 'react';

import { themeConfig } from '@/lib/theme';

export interface ProvidersProps {
  children: ReactNode;
}

/**
 * Client-side provider tree: SSR style registry (prevents FOUC),
 * antd theme tokens, and the antd App context (message/modal hooks).
 */
export function Providers({ children }: ProvidersProps) {
  return (
    <AntdRegistry>
      <ConfigProvider theme={themeConfig}>
        <AntdApp>{children}</AntdApp>
      </ConfigProvider>
    </AntdRegistry>
  );
}
