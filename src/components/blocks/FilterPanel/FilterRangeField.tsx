'use client';

import * as styles from './styles';

import {
  Slider,
  type SliderValueChangeDetails,
} from '@/components/elements/slider/slider';

type FilterRangeFieldProps = {
  label: string;
  /** 右に太字で出す現在の範囲（例: 2〜4人） */
  valueText: string;
  value: number[];
  min: number;
  max: number;
  onValueChange: (details: SliderValueChangeDetails) => void;
  onValueChangeEnd: () => void;
  /** スクリーンリーダー向けの値の読み上げ */
  formatValue: (value: number) => string;
};

/** 見出し行（ラベル＋現在の範囲）と範囲スライダー（panel 用） */
export const FilterRangeField = ({
  label,
  valueText,
  value,
  min,
  max,
  onValueChange,
  onValueChangeEnd,
  formatValue,
}: FilterRangeFieldProps) => (
  <div className={styles.rangeField}>
    <div className={styles.rangeField_header}>
      <span className={styles.rangeField_label}>{label}</span>
      <strong className={styles.rangeField_value}>{valueText}</strong>
    </div>
    <Slider
      aria-label={label}
      value={value}
      onValueChange={onValueChange}
      onValueChangeEnd={onValueChangeEnd}
      getAriaValueText={(details) => formatValue(details.value)}
      min={min}
      max={max}
      step={1}
      range
    />
  </div>
);
