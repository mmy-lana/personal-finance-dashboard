'use client';

import { UserOutlined } from '@ant-design/icons';
import { App, Avatar, Button, Card, Col, InputNumber, Row, Select, Space, Typography } from 'antd';
import { useState } from 'react';

import type { CurrencyCode } from '@/domain/finance/constants/currencies';
import { CURRENCIES } from '@/domain/finance/constants/currencies';
import { USER_PROFILE } from '@/lib/profile';
import { useFinance } from '@/state/finance/FinanceContext';
import { BRAND } from '@/lib/theme/palette';

const { Text } = Typography;

const CARD_BODY_STYLE = { paddingTop: 16 } as const;

function sectionTitleStyle(): React.CSSProperties {
  return { fontWeight: 600, color: BRAND.ink };
}

/** `/settings` panels: currency, starting balance, profile and data reset. */
export function SettingsPanel() {
  const {
    currency,
    setCurrency,
    startingBalance,
    setStartingBalance,
    resetToMock,
  } = useFinance();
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
    <Row gutter={[24, 24]}>
      <Col xs={24} lg={12}>
        <Card variant="outlined" title={<span style={sectionTitleStyle()}>Display Currency</span>} styles={{ body: CARD_BODY_STYLE }}>
          <Space direction="vertical" size={8} style={{ width: '100%' }}>
            <Select<CurrencyCode>
              aria-label="Display currency"
              value={currency}
              options={currencyOptions}
              onChange={setCurrency}
              style={{ width: 280, maxWidth: '100%' }}
            />
            <Text type="secondary" style={{ fontSize: 12.5 }}>
              Reformats every amount across the dashboard instantly (JPY shows no decimals).
            </Text>
          </Space>
        </Card>
      </Col>

      <Col xs={24} lg={12}>
        <Card variant="outlined" title={<span style={sectionTitleStyle()}>Starting Balance</span>} styles={{ body: CARD_BODY_STYLE }}>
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
              style={{ width: 220 }}
            />
            <Text type="secondary" style={{ fontSize: 12.5 }}>
              Seeds the Balance Trend chart before the first known month.
            </Text>
          </Space>
        </Card>
      </Col>

      <Col xs={24} lg={12}>
        <Card variant="outlined" title={<span style={sectionTitleStyle()}>Profile</span>} styles={{ body: CARD_BODY_STYLE }}>
          <Space size={14} align="center">
            <Avatar
              size={48}
              icon={<UserOutlined />}
              style={{ background: `linear-gradient(135deg, ${BRAND.primary}, ${BRAND.accent})` }}
            />
            <div>
              <div style={{ fontWeight: 600, color: BRAND.ink }}>{USER_PROFILE.name}</div>
              <Text type="secondary" style={{ fontSize: 12.5 }}>
                {USER_PROFILE.subtitle}
              </Text>
              <div style={{ marginTop: 2, fontSize: 12.5, color: BRAND.text }}>
                Displaying in {CURRENCIES[currency].label} ({symbol})
              </div>
            </div>
          </Space>
        </Card>
      </Col>

      <Col xs={24} lg={12}>
        <Card variant="outlined" title={<span style={sectionTitleStyle()}>Data</span>} styles={{ body: CARD_BODY_STYLE }}>
          <Space direction="vertical" size={12}>
            <Text type="secondary" style={{ fontSize: 12.5 }}>
              Changes persist locally in this browser. Resetting discards every edit
              (transactions, budgets, balance) and restores the demo dataset.
            </Text>
            <Button danger onClick={handleReset}>
              Reset demo data
            </Button>
          </Space>
        </Card>
      </Col>
    </Row>
  );
}
