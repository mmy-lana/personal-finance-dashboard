'use client';

import { App, Button, Col, InputNumber, Row, Select, Space, Typography } from 'antd';
import { useState } from 'react';

import { DocumentCard } from '@/components/molecules/DocumentCard';
import type { CurrencyCode } from '@/domain/finance/constants/currencies';
import { CURRENCIES } from '@/domain/finance/constants/currencies';
import { USER_PROFILE } from '@/lib/profile';
import { useFinance } from '@/state/finance/FinanceContext';

const { Text } = Typography;

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

/**
 * `/settings` panels: currency, starting balance, profile and data reset.
 *
 * Fields are grouped in two columns of document cards; every control is labelled
 * (`aria-label`, not placeholder text) and every explanation is a caption in the
 * same 12px step used everywhere else.
 */
export function SettingsPanel() {
  const { currency, setCurrency, startingBalance, setStartingBalance, resetToMock } = useFinance();
  const { modal, message } = App.useApp();
  const [balanceDraft, setBalanceDraft] = useState<number>(startingBalance);

  const currencyOptions = Object.values(CURRENCIES).map((config) => ({
    value: config.code as CurrencyCode,
    label: `${config.symbol} ${config.code} — ${config.label}`,
  }));

  const handleReset = () => {
    modal.confirm({
      title: 'Reset demo data?',
      content:
        'Restores the mock transactions and budgets, USD currency and the original starting balance.',
      okText: 'Reset',
      okButtonProps: { danger: true },
      cancelText: 'Cancel',
      onOk: () => {
        resetToMock();
        message.success('Demo data restored');
      },
    });
  };

  const symbol = CURRENCIES[currency].symbol;

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} lg={12}>
        <DocumentCard title="Display currency" bodyPaddingTop={12}>
          <Space direction="vertical" size={8} style={{ width: '100%' }}>
            <Select<CurrencyCode>
              aria-label="Display currency"
              value={currency}
              options={currencyOptions}
              onChange={setCurrency}
              style={{ width: 280, maxWidth: '100%' }}
            />
            <Text className="ff-caption">
              Reformats every amount across the dashboard instantly (JPY shows no decimals).
            </Text>
          </Space>
        </DocumentCard>
      </Col>

      <Col xs={24} lg={12}>
        <DocumentCard title="Starting balance" bodyPaddingTop={12}>
          <Space direction="vertical" size={8} style={{ width: '100%' }}>
            <InputNumber
              aria-label="Starting balance"
              min={0}
              max={100_000_000}
              step={500}
              prefix={symbol}
              value={balanceDraft}
              onChange={(value) => setBalanceDraft(typeof value === 'number' ? value : 0)}
              onBlur={() => setStartingBalance(balanceDraft)}
              onPressEnter={() => setStartingBalance(balanceDraft)}
              inputMode="decimal"
              autoComplete="off"
              style={{ width: 220 }}
            />
            <Text className="ff-caption">
              Seeds the balance trend before the first known month.
            </Text>
          </Space>
        </DocumentCard>
      </Col>

      <Col xs={24} lg={12}>
        <DocumentCard title="Profile" bodyPaddingTop={12}>
          <div className="ff-profile">
            <span className="ff-profile-mark" aria-hidden="true">
              {initials(USER_PROFILE.name)}
            </span>
            <div className="ff-profile-text">
              <p className="ff-profile-name">{USER_PROFILE.name}</p>
              <p className="ff-caption">{USER_PROFILE.subtitle}</p>
              <p className="ff-caption">
                Displaying in {CURRENCIES[currency].label} ({symbol})
              </p>
            </div>
          </div>
        </DocumentCard>
      </Col>

      <Col xs={24} lg={12}>
        <DocumentCard title="Data" bodyPaddingTop={12}>
          <Space direction="vertical" size={12}>
            <Text className="ff-caption">
              Changes persist in this browser. Resetting discards every edit — transactions,
              budgets and the starting balance — and restores the demo dataset.
            </Text>
            <Button danger onClick={handleReset}>
              Reset demo data
            </Button>
          </Space>
        </DocumentCard>
      </Col>
    </Row>
  );
}
