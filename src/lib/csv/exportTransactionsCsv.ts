import type { Transaction } from '@/domain/finance/types';

const CSV_HEADERS = ['Date', 'Description', 'Category', 'Type', 'Amount', 'Account', 'Status'] as const;

/** RFC-4180: quote fields containing separators/quotes/newlines; escape inner quotes. */
function escapeCsvField(value: string | number): string {
  const serialized = String(value);
  return /["\r\n,]/.test(serialized) ? `"${serialized.replaceAll('"', '""')}"` : serialized;
}

function buildCsv(rows: readonly Transaction[]): string {
  const lines = [
    CSV_HEADERS.join(','),
    ...rows.map((txn) =>
      [txn.date, txn.description, txn.category, txn.type, txn.amount, txn.account, txn.status]
        .map(escapeCsvField)
        .join(','),
    ),
  ];
  // UTF-8 BOM keeps Excel happy with non-ASCII descriptions.
  return `\uFEFF${lines.join('\r\n')}`;
}

/**
 * Downloads the given transactions as a CSV file via a temporary object URL.
 * Zero-dependency (Blob + anchor download); no-op during SSR.
 */
export function exportTransactionsCsv(
  transactions: readonly Transaction[],
  fileName = 'finflow-transactions.csv',
): void {
  if (typeof document === 'undefined') return;

  const csv = buildCsv(transactions);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
