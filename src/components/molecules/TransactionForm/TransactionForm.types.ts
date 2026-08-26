import type { Dayjs } from 'dayjs';
import type { TxnCategory, TxnStatus, TxnType } from '@/domain/finance/types';

/** antd Form value shape for the transaction editor. */
export interface TransactionFormValues {
  /** dayjs value; transformed to 'YYYY-MM-DD' on submit. */
  date: Dayjs | null;
  description: string;
  type: TxnType;
  category: TxnCategory | undefined;
  /** null while the input is cleared; validated to be > 0. */
  amount: number | null;
  account: string;
  status: TxnStatus;
}
