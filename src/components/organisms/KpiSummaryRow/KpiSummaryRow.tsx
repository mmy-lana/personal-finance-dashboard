'use client';

import { FallOutlined, FundOutlined, RiseOutlined, WalletFilled } from '@ant-design/icons';
import { Col, Progress, Row } from 'antd';

import { KpiCard } from '@/components/molecules/KpiCard';
import type { KpiSummary } from '@/domain/finance/types';
import { BRAND } from '@/lib/theme/palette';

export interface KpiSummaryRowProps {
  kpis: KpiSummary;
}

/** Responsive row of the four headline KPIs (1 / 2 / 4 across). */
export function KpiSummaryRow({ kpis }: KpiSummaryRowProps) {
  const ratePercent = Math.round(kpis.savingsRate * 100);

  return (
    <Row gutter={[24, 24]}>
      <Col xs={24} sm={12} lg={6}>
        <KpiCard
          title="Total Income"
          value={kpis.totalIncome}
          decimals={0}
          accent={BRAND.accent}
          icon={<RiseOutlined />}
          delta={kpis.incomeDelta}
          upIsGood
        />
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <KpiCard
          title="Total Expense"
          value={kpis.totalExpense}
          decimals={0}
          accent={BRAND.danger}
          icon={<FallOutlined />}
          delta={kpis.expenseDelta}
          upIsGood={false}
        />
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <KpiCard
          title="Net Savings"
          value={kpis.netSavings}
          decimals={0}
          accent={BRAND.primary}
          icon={<WalletFilled />}
        />
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <KpiCard
          title="Savings Rate"
          value={kpis.savingsRate}
          format="percent"
          accent={BRAND.primaryHover}
          icon={<FundOutlined />}
          delta={kpis.savingsRateDelta}
          upIsGood
          footer={
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Progress
                type="circle"
                percent={ratePercent}
                size={52}
                strokeColor={BRAND.primary}
                trailColor={BRAND.border}
                aria-label={`Savings rate ${ratePercent}%`}
              />
              <span style={{ fontSize: 12, color: BRAND.text }}>
                of income kept this period
              </span>
            </div>
          }
        />
      </Col>
    </Row>
  );
}
