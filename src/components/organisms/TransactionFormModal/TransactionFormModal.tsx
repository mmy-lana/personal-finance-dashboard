'use client';

import { App, Drawer, Form, Grid, Modal } from 'antd';
import dayjs from 'dayjs';
import { useEffect } from 'react';

import { TransactionForm } from '@/components/molecules/TransactionForm';
import type { TransactionFormValues } from '@/components/molecules/TransactionForm';
import type { Transaction } from '@/domain/finance/types';
import { useFinance } from '@/state/finance/FinanceContext';

export interface TransactionFormModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  /** Required in edit mode; supplies the id and initial field values. */
  initialValues?: Transaction;
  onOpenChange: (open: boolean) => void;
  /** Fired after a successful submit (data already dispatched). */
  onSubmitSuccess?: () => void;
}

function createDefaults(): TransactionFormValues {
  return {
    date: dayjs(),
    description: '',
    type: 'expense',
    category: undefined,
    amount: null,
    account: 'Checking',
    status: 'completed',
  };
}

/**
 * Add/Edit transaction editor. Renders a full-height right `Drawer` below md
 * and a centered 480px `Modal` on desktop. Submits into the finance store
 * (ADD/UPDATE) and reports success via the antd App message system.
 */
export function TransactionFormModal({
  open,
  mode,
  initialValues,
  onOpenChange,
  onSubmitSuccess,
}: TransactionFormModalProps) {
  const [form] = Form.useForm<TransactionFormValues>();
  const screens = Grid.useBreakpoint();
  const isMobile = screens.md !== true;
  const isEdit = mode === 'edit';

  const { addTransaction, updateTransaction } = useFinance();
  const { message } = App.useApp();

  useEffect(() => {
    if (!open) return;
    if (isEdit && initialValues) {
      form.setFieldsValue({ ...initialValues, date: dayjs(initialValues.date) });
    } else {
      form.setFieldsValue(createDefaults());
    }
  }, [open, isEdit, initialValues, form]);

  const handleClose = () => onOpenChange(false);

  const handleFinish = (values: TransactionFormValues) => {
    if (values.date === null || values.category === undefined || values.amount === null) {
      // Guard for the type-checker; the form rules make this unreachable.
      return;
    }

    const payload = {
      date: values.date.format('YYYY-MM-DD'),
      description: values.description.trim(),
      category: values.category,
      type: values.type,
      amount: values.amount,
      account: values.account,
      status: values.status,
    };

    if (isEdit && initialValues) {
      updateTransaction({ ...payload, id: initialValues.id });
      void message.success('Transaction updated');
    } else {
      addTransaction(payload);
      void message.success('Transaction added');
    }
    onOpenChange(false);
    onSubmitSuccess?.();
  };

  const title = isEdit ? 'Edit Transaction' : 'Add Transaction';
  const submitLabel = isEdit ? 'Save Changes' : 'Add Transaction';

  const shellProps = {
    open,
    destroyOnHidden: true,
    title,
  } as const;

  if (isMobile) {
    return (
      <Drawer
        {...shellProps}
        onClose={handleClose}
        placement="right"
        height="100vh"
        width="min(380px, 92vw)"
        styles={{ body: { paddingTop: 20 } }}
      >
        <TransactionForm
          form={form}
          onFinish={handleFinish}
          onCancel={handleClose}
          onSubmit={() => form.submit()}
          submitLabel={submitLabel}
        />
      </Drawer>
    );
  }

  return (
    <Modal {...shellProps} onCancel={handleClose} width={480} centered footer={null}>
      <TransactionForm
        form={form}
        onFinish={handleFinish}
        onCancel={handleClose}
        onSubmit={() => form.submit()}
        submitLabel={submitLabel}
      />
    </Modal>
  );
}
