'use client';

import { PlusOutlined } from '@ant-design/icons';
import { App, Button } from 'antd';
import { useCallback, useMemo, useState } from 'react';

import { PageHeader } from '@/components/atoms/PageHeader';
import { TransactionFormModal } from '@/components/organisms/TransactionFormModal';
import { TransactionsTable } from '@/components/organisms/TransactionsTable';
import type { Transaction } from '@/domain/finance/types';
import { useFinance } from '@/state/finance/FinanceContext';
import { useHeaderActions } from '@/state/ui/HeaderActionsContext';

/**
 * `/transactions` — full transaction workspace: interactive table (search,
 * facets, pagination, CSV export) plus add/edit modal and delete confirmation.
 */
export function TransactionsPage() {
  const { transactions, deleteTransaction } = useFinance();
  const { modal } = App.useApp();

  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);

  const openCreate = useCallback(() => {
    setEditing(null);
    setEditorOpen(true);
  }, []);

  const openEdit = useCallback((txn: Transaction) => {
    setEditing(txn);
    setEditorOpen(true);
  }, []);

  const closeEditor = useCallback(() => {
    setEditorOpen(false);
    setEditing(null);
  }, []);

  const requestDelete = useCallback(
    (id: string) => {
      modal.confirm({
        title: 'Delete this transaction?',
        content: 'It will be removed permanently and all totals will recompute.',
        okText: 'Delete',
        okButtonProps: { danger: true },
        cancelText: 'Cancel',
        onOk: () => {
          deleteTransaction(id);
        },
      });
    },
    [modal, deleteTransaction],
  );

  const headerActions = useMemo(
    () => (
      <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
        Add Transaction
      </Button>
    ),
    [openCreate],
  );
  useHeaderActions(headerActions);

  return (
    <div className="ff-stack">
      <PageHeader
        eyebrow="Ledger"
        title="Transactions"
        meta={`${transactions.length} entries · search, filter and edit any line without leaving the table`}
      />
      <TransactionsTable
        transactions={transactions}
        variant="full"
        onEdit={openEdit}
        onDelete={requestDelete}
      />

      <TransactionFormModal
        open={editorOpen}
        mode={editing ? 'edit' : 'create'}
        initialValues={editing ?? undefined}
        onOpenChange={(open) => {
          if (!open) closeEditor();
        }}
      />
    </div>
  );
}
