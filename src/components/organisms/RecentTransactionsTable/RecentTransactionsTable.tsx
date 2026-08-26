'use client';

import { Card, Grid, Table } from 'antd';

import type { Transaction } from '@/domain/finance/types';
import { buildTransactionColumns } from './RecentTransactionsTable.columns';

export interface RecentTransactionsTableProps {
  transactions: Transaction[];
}

/** Latest activity table; columns and scroll adapt to breakpoint. */
export function RecentTransactionsTable({ transactions }: RecentTransactionsTableProps) {
  const screens = Grid.useBreakpoint();
  const showAccount = screens.lg === true;
  const showType = screens.sm === true;

  return (
    <Card
      variant="outlined"
      title="Recent Transactions"
      extra={
        <span style={{ fontSize: 13, color: '#475569' }}>
          Showing latest {transactions.length}
        </span>
      }
      styles={{ body: { paddingTop: 4 } }}
    >
      <Table<Transaction>
        rowKey="id"
        size="middle"
        columns={buildTransactionColumns({ showAccount, showType })}
        dataSource={transactions}
        pagination={false}
        scroll={{ x: showAccount ? 720 : showType ? 620 : 520 }}
        aria-label="Recent transactions"
      />
    </Card>
  );
}
