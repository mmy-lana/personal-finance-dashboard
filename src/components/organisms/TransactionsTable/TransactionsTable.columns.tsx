'use client';

import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { Button, Space, Tooltip } from 'antd';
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

export interface TransactionColumnOptions extends TransactionColumnFlags {
  /** Enables the row-actions column (full variant only). */
  onEdit?: (txn: Transaction) => void;
  onDelete?: (id: string) => void;
}

const TYPE_LABEL: Record<TxnType, string> = {
  income: 'Income',
  expense: 'Expense',
};

const STATUS_COLOR: Record<TxnStatus, string> = {
  completed: BRAND.accent,
  pending: BRAND.warning,
  failed: BRAND.danger,
};

/** Builds the transactions column set filtered by responsive flags. */
export function buildTransactionColumns(
  options: TransactionColumnOptions,
): ColumnsType<Transaction> {
  const columns: ColumnsType<Transaction> = [
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      width: 96,
      render: (date: string) => <span className="ff-cell-quiet">{dayjs(date).format('MMM D')}</span>,
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
      render: (description: string) => <span className="ff-cell-primary">{description}</span>,
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      width: 148,
      render: (category: string) => (
        <span className="ff-cell-category">
          <span
            aria-hidden="true"
            className="ff-legend-swatch"
            style={{ background: getCategoryColor(category) }}
          />
          {category}
        </span>
      ),
    },
  ];

  if (options.showAccount) {
    columns.push({
      title: 'Account',
      dataIndex: 'account',
      key: 'account',
      width: 116,
      render: (account: string) => <span className="ff-cell-quiet">{account}</span>,
    });
  }

  if (options.showType) {
    columns.push({
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      width: 92,
      render: (type: TxnType) => <span className="ff-cell-label">{TYPE_LABEL[type]}</span>,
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
      <span className="ff-status">
        <span
          aria-hidden="true"
          className="ff-status-dot"
          style={{ background: STATUS_COLOR[status] }}
        />
        {status}
      </span>
    ),
  });

  if (options.onEdit || options.onDelete) {
    columns.push({
      title: <span className="ff-sr-only">Actions</span>,
      key: 'actions',
      fixed: 'right',
      align: 'right',
      width: 96,
      render: (_, record) => (
        <Space size={0}>
          {options.onEdit ? (
            <Tooltip title="Edit">
              <Button
                type="text"
                size="small"
                icon={<EditOutlined />}
                aria-label={`Edit ${record.description}`}
                onClick={() => options.onEdit?.(record)}
              />
            </Tooltip>
          ) : null}
          {options.onDelete ? (
            <Tooltip title="Delete">
              <Button
                type="text"
                size="small"
                danger
                icon={<DeleteOutlined />}
                aria-label={`Delete ${record.description}`}
                onClick={() => options.onDelete?.(record.id)}
              />
            </Tooltip>
          ) : null}
        </Space>
      ),
    });
  }

  return columns;
}
