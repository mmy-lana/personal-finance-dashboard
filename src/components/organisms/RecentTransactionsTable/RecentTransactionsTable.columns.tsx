'use client';

import dayjs from 'dayjs';
import type { ColumnsType } from 'antd/es/table';

import type { Transaction, TxnStatus, TxnType } from '@/domain/finance/types';
import { getCategoryColor } from '@/domain/finance/constants/palette';
import { CurrencyText } from '@/components/atoms/CurrencyText';
import { BRAND } from '@/lib/theme/palette';

export interface TransactionColumnFlags {
  /** Account column is desktop-only (≥ lg). */
  showAccount: boolean;
  /** Type column hidden on small phones (< sm). */
  showType: boolean;
}

const TYPE_LABEL: Record<TxnType, string> = {
  income: 'Income',
  expense: 'Expense',
};

/** Builds the transactions column set filtered by responsive flags. */
export function buildTransactionColumns(
  flags: TransactionColumnFlags,
): ColumnsType<Transaction> {
  const columns: ColumnsType<Transaction> = [
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      width: 96,
      render: (date: string) => (
        <span style={{ color: BRAND.text }}>{dayjs(date).format('MMM D')}</span>
      ),
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
      render: (description: string) => (
        <span style={{ fontWeight: 500, color: BRAND.inkSoft }}>{description}</span>
      ),
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      width: 148,
      render: (category: string) => (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 13,
            color: BRAND.inkSoft,
          }}
        >
          <span
            aria-hidden="true"
            style={{ width: 8, height: 8, borderRadius: 4, background: getCategoryColor(category) }}
          />
          {category}
        </span>
      ),
    },
  ];

  if (flags.showAccount) {
    columns.push({
      title: 'Account',
      dataIndex: 'account',
      key: 'account',
      width: 116,
      render: (account: string) => (
        <span style={{ color: BRAND.text }}>{account}</span>
      ),
    });
  }

  if (flags.showType) {
    columns.push({
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      width: 92,
      render: (type: TxnType) => (
        <span style={{ fontSize: 12, fontWeight: 600, color: BRAND.text }}>
          {TYPE_LABEL[type]}
        </span>
      ),
    });
  }

  columns.push({
    title: 'Amount',
    dataIndex: 'amount',
    key: 'amount',
    align: 'right',
    width: 120,
    render: (amount: number, record) => (
      <CurrencyText
        value={amount}
        tone={record.type === 'income' ? 'positive' : 'default'}
      />
    ),
  });

  columns.push({
    title: 'Status',
    dataIndex: 'status',
    key: 'status',
    width: 110,
    render: (status: TxnStatus) => (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          fontSize: 12.5,
          textTransform: 'capitalize',
          color:
            status === 'completed'
              ? BRAND.accent
              : status === 'pending'
                ? BRAND.warning
                : BRAND.danger,
          fontWeight: 600,
        }}
      >
        <span
          aria-hidden="true"
          style={{ width: 7, height: 7, borderRadius: 4, background: 'currentColor' }}
        />
        {status}
      </span>
    ),
  });

  return columns;
}
