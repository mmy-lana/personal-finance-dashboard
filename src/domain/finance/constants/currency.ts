/** Account currency configuration. Frontend-only app → USD by default. */
export const CURRENCY_CODE = 'USD';
export const CURRENCY_LOCALE = 'en-US';
export const CURRENCY_SYMBOL = '$';

/** Account labels used across mock data and the transactions table. */
export const ACCOUNTS = ['Checking', 'Savings', 'Credit Card'] as const;
export type AccountName = (typeof ACCOUNTS)[number];
