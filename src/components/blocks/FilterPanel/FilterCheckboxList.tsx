'use client';

import { useState } from 'react';
import { CaretDown, CaretUp } from '@phosphor-icons/react/ssr';

import * as styles from './styles';

import { Checkbox } from '@/components/elements/checkbox/checkbox';
import { underlineLabel } from '@/styles/interaction';

import type { FilterOption } from './interface';

type FilterCheckboxListProps = {
  /** グループ名（fieldset の legend） */
  legend: string;
  options: FilterOption[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  /** 折りたたみ時に表示する件数 */
  initialShowCount: number;
};

/**
 * 選択肢をチェックボックスの縦リストで並べる（panel 用）
 * 行のホバーで地を明るくし、名前に下線を出す。
 */
export const FilterCheckboxList = ({
  legend,
  options,
  selectedIds,
  onToggle,
  initialShowCount,
}: FilterCheckboxListProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (options.length === 0) return null;

  const visibleOptions = isExpanded
    ? options
    : options.slice(0, initialShowCount);
  const hiddenCount = options.length - initialShowCount;

  return (
    <fieldset className={styles.checkboxList}>
      <legend className={styles.checkboxList_legend}>{legend}</legend>
      {visibleOptions.map((option) => (
        <Checkbox
          key={option.id}
          checked={selectedIds.includes(option.id)}
          onCheckedChange={() => onToggle(option.id)}
          className={styles.checkboxRowClassName}
        >
          <span className={underlineLabel}>{option.name}</span>
        </Checkbox>
      ))}
      {hiddenCount > 0 && (
        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded(!isExpanded)}
          className={styles.checkboxList_moreButtonClassName}
        >
          {isExpanded ? (
            <CaretUp size={12} aria-hidden="true" />
          ) : (
            <CaretDown size={12} aria-hidden="true" />
          )}
          <span className={underlineLabel}>
            {isExpanded ? '閉じる' : `他${hiddenCount}件を表示`}
          </span>
        </button>
      )}
    </fieldset>
  );
};
