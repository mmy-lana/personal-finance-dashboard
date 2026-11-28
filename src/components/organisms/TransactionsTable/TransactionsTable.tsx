'use client';

import { FilterOutlined, SearchOutlined, DownloadOutlined, ClearOutlined } from '@ant-design/icons';
import { Badge, Button, Flex, Grid, Input, Popover, Segmented, Select, Space, Table, Tag } from 'antd';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ColumnsType } from 'antd/es/table';

import type { Transaction, TxnStatus, TxnType } from '@/domain/finance/types';
import { EXPENSE_CATEGORIES } from '@/domain/finance/constants/categories';
import { ACCOUNTS } from '@/domain/finance/constants/currency';
import { filterTransactions } from '@/domain/finance/selectors';
import { exportTransactionsCsv } from '@/lib/csv/exportTransactionsCsv';
import { DocumentCard } from '@/components/molecules/DocumentCard';
import { buildTransactionColumns } from './TransactionsTable.columns';

export type TransactionsTableVariant = 'summary' | 'full';

export interface TransactionsTableProps {
  transactions: Transaction[];
  variant: TransactionsTableVariant;
  /** Full variant only: row edit action. */
  onEdit?: (txn: Transaction) => void;
  /** Full variant only: row delete action. */
  onDelete?: (id: string) => void;
  /** Rows per page; defaults to 10 (summary) / 25 (full). */
  pageSize?: number;
}

interface TableFilters {
  search: string;
  categories: string[];
  account: string | null;
  type: TxnType | 'all';
  statuses: TxnStatus[];
}

const EMPTY_FILTERS: TableFilters = {
  search: '',
  categories: [],
  account: null,
  type: 'all',
  statuses: [],
};

const TYPE_FILTER_OPTIONS: { label: string; value: TxnType | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Income', value: 'income' },
  { label: 'Expense', value: 'expense' },
];

const STATUS_TAG_OPTIONS: TxnStatus[] = ['completed', 'pending', 'failed'];

const PAGE_SIZE_OPTIONS: number[] = [10, 25, 50];

/** Normalizes Select onChange values (single vs multiple mode). */
function toStringArray(value: string | string[]): string[] {
  return Array.isArray(value) ? [...value] : [value];
}

function capitalize(value: TxnStatus): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

interface TableViewProps {
  dataSource: Transaction[];
  columns: ColumnsType<Transaction>;
  isFull: boolean;
  pageSize: number;
  scrollX: number;
  ariaLabel: string;
}

/**
 * Stateful table body. Pagination state lives here (uncontrolled-style but
 * explicitly owned), and the parent remounts this view via `key` whenever the
 * filter signature changes — so results always restart at page one without
 * any setState-in-effect gymnastics.
 */
function TransactionsTableView({
  dataSource,
  columns,
  isFull,
  pageSize,
  scrollX,
  ariaLabel,
}: TableViewProps) {
  const [current, setCurrent] = useState(1);
  const [size, setSize] = useState(pageSize);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // antd owns the horizontal-scroll container (.ant-table-content) as internal
  // DOM; make it keyboard-focusable with an accessible name so keyboard users
  // can scroll clipped columns (WCAG 2.1.1; axe scrollable-region-focusable).
  useEffect(() => {
    const scroller = wrapperRef.current?.querySelector('.ant-table-content');
    if (scroller) {
      scroller.setAttribute('tabindex', '0');
      scroller.setAttribute('role', 'region');
      scroller.setAttribute('aria-label', `${ariaLabel} (scrollable table region)`);
    }
  });

  return (
    <div ref={wrapperRef}>
      <Table<Transaction>
      rowKey="id"
      size="middle"
      columns={columns}
      dataSource={dataSource}
      aria-label={ariaLabel}
      pagination={
        isFull
          ? {
              current,
              pageSize: size,
              onChange: (page, nextSize) => {
                setCurrent(page);
                setSize(nextSize);
              },
              showSizeChanger: true,
              pageSizeOptions: PAGE_SIZE_OPTIONS,
              showTotal: (total) => `${total} transactions`,
              size: 'small',
            }
          : false
      }
      scroll={{ x: scrollX }}
      />
    </div>
  );
}

/**
 * Transactions table.
 * `summary`: compact dashboard card (latest rows, no controls).
 * `full`: searchable/filterable/paginated table with CSV export and
 * responsive facet collapsing behind a "Filters" popover below md.
 */
export function TransactionsTable({
  transactions,
  variant,
  onEdit,
  onDelete,
  pageSize,
}: TransactionsTableProps) {
  const screens = Grid.useBreakpoint();
  // SSR-safe defaults: assume the wide layout until breakpoints resolve so the
  // server HTML matches the desktop render (no post-hydration column reflow).
  const isDesktop = screens.md !== false;
  const isFull = variant === 'full';
  const showAccount = screens.lg !== false;
  const showType = screens.sm !== false;

  const defaultPageSize = pageSize ?? (isFull ? 25 : 10);

  const [filters, setFilters] = useState<TableFilters>(EMPTY_FILTERS);

  const filtered = useMemo(() => {
    if (!isFull) return transactions.slice(0, defaultPageSize);
    return filterTransactions(transactions, {
      search: filters.search,
      categories: filters.categories,
      accounts: filters.account ? [filters.account] : undefined,
      type: filters.type,
      statuses: filters.statuses,
    });
  }, [isFull, transactions, filters, defaultPageSize]);

  // Remounting the view on every filter change resets its page to 1.
  const filterSignature = [
    filters.search,
    [...filters.categories].sort().join(','),
    filters.account ?? '',
    filters.type,
    [...filters.statuses].sort().join(','),
  ].join('|');

  const columns = useMemo(
    () =>
      buildTransactionColumns({
        showAccount,
        showType,
        onEdit: isFull ? onEdit : undefined,
        onDelete: isFull ? onDelete : undefined,
      }),
    [showAccount, showType, isFull, onEdit, onDelete],
  );

  const activeFacets =
    filters.categories.length > 0 ||
    filters.account !== null ||
    filters.type !== 'all' ||
    filters.statuses.length > 0;

  const toggleStatus = (status: TxnStatus, checked: boolean): void => {
    setFilters((prev) => ({
      ...prev,
      statuses: checked
        ? [...prev.statuses, status]
        : prev.statuses.filter((s) => s !== status),
    }));
  };

  const clearFilters = (): void => setFilters(EMPTY_FILTERS);

  const categorySelect = (
    <Select
      mode="multiple"
      allowClear
      placeholder="Categories"
      aria-label="Filter by categories"
      value={filters.categories}
      options={EXPENSE_CATEGORIES.map((category) => ({ label: category, value: category }))}
      onChange={(value) =>
        setFilters((prev) => ({ ...prev, categories: toStringArray(value) }))
      }
      style={{ minWidth: isDesktop ? 200 : '100%', maxWidth: '100%' }}
      maxTagCount={2}
      popupMatchSelectWidth={false}
    />
  );

  const accountSelect = (
    <Select
      allowClear
      placeholder="All accounts"
      aria-label="Filter by account"
      value={filters.account}
      options={ACCOUNTS.map((account) => ({ label: account, value: account }))}
      onChange={(value) => setFilters((prev) => ({ ...prev, account: value ?? null }))}
      style={{ minWidth: isDesktop ? 140 : '100%' }}
      popupMatchSelectWidth={false}
    />
  );

  const typeSegmented = (
    <Segmented<TxnType | 'all'>
      aria-label="Type filter"
      block={!isDesktop}
      options={TYPE_FILTER_OPTIONS}
      value={filters.type}
      onChange={(value) => setFilters((prev) => ({ ...prev, type: value }))}
    />
  );

  const statusTags = (
    <Space size={4} wrap>
      {STATUS_TAG_OPTIONS.map((status) => (
        <Tag.CheckableTag
          key={status}
          checked={filters.statuses.includes(status)}
          onChange={(checked) => toggleStatus(status, checked)}
        >
          {capitalize(status)}
        </Tag.CheckableTag>
      ))}
    </Space>
  );

  const clearButton = (
    <Button size="small" icon={<ClearOutlined />} onClick={clearFilters} disabled={!activeFacets}>
      Clear
    </Button>
  );

  const mobileFacetsPanel = (
    <Space direction="vertical" size={12} style={{ minWidth: 220 }}>
      {categorySelect}
      {accountSelect}
      {typeSegmented}
      {statusTags}
      {clearButton}
    </Space>
  );

  const toolbar = !isFull ? null : (
    <Flex gap={8} wrap="wrap" justify="space-between" align="center" style={{ marginBottom: 12 }}>
      <Input
        allowClear
        prefix={<SearchOutlined className="ff-input-icon" />}
        placeholder="Search description"
        aria-label="Search transactions by description"
        value={filters.search}
        onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value }))}
        style={{ width: isDesktop ? 240 : '100%' }}
      />

      {isDesktop ? (
        <Space wrap size={8}>
          {categorySelect}
          {accountSelect}
          {typeSegmented}
          {statusTags}
          {clearButton}
        </Space>
      ) : (
        <Popover
          content={mobileFacetsPanel}
          trigger="click"
          placement="bottomRight"
          title="Filters"
        >
          <Badge dot={activeFacets}>
            <Button icon={<FilterOutlined />}>Filters</Button>
          </Badge>
        </Popover>
      )}

      <Button
        icon={<DownloadOutlined />}
        onClick={() => exportTransactionsCsv(filtered)}
        disabled={filtered.length === 0}
      >
        Export CSV
      </Button>
    </Flex>
  );

  return (
    <DocumentCard
      title={isFull ? 'All transactions' : 'Recent entries'}
      extra={
        <span className="ff-card-aside">
          {isFull
            ? `${filtered.length} of ${transactions.length}`
            : `Latest ${Math.min(transactions.length, defaultPageSize)}`}
        </span>
      }
      bodyPaddingTop={isFull ? 16 : 4}
    >
      {toolbar}
      <TransactionsTableView
        key={filterSignature}
        dataSource={filtered}
        columns={columns}
        isFull={isFull}
        pageSize={defaultPageSize}
        scrollX={(showAccount && isFull ? 880 : showType ? 720 : 620) + (isFull ? 96 : 0)}
        ariaLabel={isFull ? 'All transactions' : 'Recent transactions'}
      />
    </DocumentCard>
  );
}
