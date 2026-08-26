'use client';

import { Segmented } from 'antd';

import type { PeriodPreset } from '@/types/common.types';

const OPTIONS: { label: string; value: PeriodPreset }[] = [
  { label: '1M', value: '1M' },
  { label: '6M', value: '6M' },
  { label: '12M', value: '12M' },
];

export interface FilterSegmentedProps {
  value: PeriodPreset;
  onChange: (value: PeriodPreset) => void;
}

/** Period window selector: 1M / 6M / 12M. */
export function FilterSegmented({ value, onChange }: FilterSegmentedProps) {
  return (
    <Segmented<PeriodPreset>
      aria-label="Period"
      options={OPTIONS}
      value={value}
      onChange={onChange}
    />
  );
}
