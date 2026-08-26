import dayjs from 'dayjs';

/** '2025-09' → 'Sep' */
export function formatMonth(month: string): string {
  return dayjs(`${month}-01`).format('MMM');
}

/** '2025-09' → 'September 2025' */
export function formatMonthLong(month: string): string {
  return dayjs(`${month}-01`).format('MMMM YYYY');
}
