'use client';

import { Button, Col, DatePicker, Form, Input, InputNumber, Row, Segmented, Select, Space } from 'antd';
import type { FormInstance } from 'antd';

import type { TxnType } from '@/domain/finance/types';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
} from '@/domain/finance/constants/categories';
import { ACCOUNTS } from '@/domain/finance/constants/currency';
import { CURRENCIES } from '@/domain/finance/constants/currencies';
import { useFinance } from '@/state/finance/FinanceContext';
import type { TransactionFormValues } from './TransactionForm.types';

export interface TransactionFormProps {
  form: FormInstance<TransactionFormValues>;
  /** Receives validated values after a successful antd Form submission. */
  onFinish: (values: TransactionFormValues) => void;
  onCancel: () => void;
  onSubmit: () => void;
  submitLabel: string;
}

const TYPE_OPTIONS: { label: string; value: TxnType }[] = [
  { label: 'Income', value: 'income' },
  { label: 'Expense', value: 'expense' },
];

const STATUS_OPTIONS: { label: string; value: TransactionFormValues['status'] }[] = [
  { label: 'Completed', value: 'completed' },
  { label: 'Pending', value: 'pending' },
  { label: 'Failed', value: 'failed' },
];

const ACCOUNT_OPTIONS = ACCOUNTS.map((account) => ({ label: account, value: account }));

function categoryOptionsFor(type: TxnType) {
  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  return categories.map((category) => ({ label: category, value: category }));
}

async function validatePositiveAmount(
  _rule: unknown,
  value: number | null,
): Promise<void> {
  if (value === null || !Number.isFinite(value) || value <= 0) {
    throw new Error('Amount must be greater than zero');
  }
}

/**
 * Add/Edit transaction fields (Date, Description, Type, Category, Amount,
 * Account, Status). Two columns ≥ sm, stacked below. The footer buttons are
 * rendered by the hosting shell (Modal or Drawer).
 */
export function TransactionForm({
  form,
  onFinish,
  onCancel,
  onSubmit,
  submitLabel,
}: TransactionFormProps) {
  const selectedType = Form.useWatch('type', form) ?? 'expense';
  const { currency } = useFinance();
  const currencySymbol = CURRENCIES[currency].symbol;

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      onValuesChange={(changed) => {
        // Category lists differ per type — clear a stale selection.
        if ('type' in changed && changed.type !== undefined) {
          form.setFieldValue('category', undefined);
        }
      }}
    >
      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item
            name="date"
            label="Date"
            rules={[{ required: true, message: 'Please pick a date' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
        </Col>

        <Col xs={24} sm={12}>
          <Form.Item
            name="description"
            label="Description"
            rules={[
              { required: true, whitespace: true, message: 'Please enter a description' },
              { max: 80, message: 'Description is limited to 80 characters' },
            ]}
          >
            <Input
              maxLength={80}
              placeholder="e.g. Freshmart weekly shop"
              autoComplete="off"
              spellCheck={false}
            />
          </Form.Item>
        </Col>

        <Col xs={24} sm={12}>
          <Form.Item name="type" label="Type" rules={[{ required: true }]}>
            <Segmented<TxnType> options={TYPE_OPTIONS} block />
          </Form.Item>
        </Col>

        <Col xs={24} sm={12}>
          <Form.Item
            name="category"
            label="Category"
            rules={[{ required: true, message: 'Please select a category' }]}
          >
            <Select
              options={categoryOptionsFor(selectedType)}
              placeholder="Select category"
              showSearch
              optionFilterProp="label"
            />
          </Form.Item>
        </Col>

        <Col xs={24} sm={12}>
          <Form.Item
            name="amount"
            label="Amount"
            rules={[
              { required: true, message: 'Please enter an amount' },
              { validator: validatePositiveAmount },
            ]}
          >
            <InputNumber
              style={{ width: '100%' }}
              min={0}
              max={1_000_000_000}
              step={0.01}
              precision={2}
              prefix={currencySymbol}
              placeholder="0.00"
              inputMode="decimal"
              autoComplete="off"
              aria-label={`Amount in ${currencySymbol}`}
            />
          </Form.Item>
        </Col>

        <Col xs={24} sm={12}>
          <Form.Item
            name="account"
            label="Account"
            rules={[{ required: true, message: 'Please select an account' }]}
          >
            <Select options={ACCOUNT_OPTIONS} placeholder="Select account" />
          </Form.Item>
        </Col>

        <Col span={24}>
          <Form.Item name="status" label="Status" rules={[{ required: true }]}>
            <Select<TransactionFormValues['status']> options={STATUS_OPTIONS} />
          </Form.Item>
        </Col>
      </Row>

      <Space size={8} className="ff-form-actions">
        <Button onClick={onCancel}>Cancel</Button>
        <Button type="primary" onClick={onSubmit}>
          {submitLabel}
        </Button>
      </Space>
    </Form>
  );
}
