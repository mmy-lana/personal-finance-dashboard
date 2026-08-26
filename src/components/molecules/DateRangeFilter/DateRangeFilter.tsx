'use client';

import { DatePicker } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';

export interface DateRangeFilterProps {
  /** Active inclusive range, or null while using the caller's default. */
  value: [Dayjs, Dayjs] | null;
  onChange: (range: [Dayjs, Dayjs] | null) => void;
}

interface RangePreset {
  label: string;
  value: () => [Dayjs, Dayjs];
}

/** Quick ranges anchored to today; custom ranges come from manual picking. */
const PRESETS: RangePreset[] = [
  { label: 'This Month', value: () => [dayjs().startOf('month'), dayjs()] },
  {
    label: 'Last 3 Months',
    value: () => [dayjs().subtract(2, 'month').startOf('month'), dayjs()],
  },
  { label: 'This Year', value: () => [dayjs().startOf('year'), dayjs()] },
  {
    label: 'Last 12 Months',
    value: () => [dayjs().subtract(11, 'month').startOf('month'), dayjs()],
  },
];

/** RangePicker wrapper emitting a normalized inclusive `[start, end]` pair. */
export function DateRangeFilter({ value, onChange }: DateRangeFilterProps) {
  return (
    <DatePicker.RangePicker
      aria-label="Report date range"
      allowClear={false}
      presets={PRESETS}
      value={value}
      onChange={(dates) => {
        if (dates && dates[0] && dates[1]) {
          onChange([dates[0], dates[1]]);
        } else {
          onChange(null);
        }
      }}
    />
  );
}
