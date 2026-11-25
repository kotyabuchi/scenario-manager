'use client';

import { useState } from 'react';
import { X } from '@phosphor-icons/react/ssr';

import * as styles from './styles';

import { underlineLabel, underlineLabelOnDark } from '@/styles/interaction';

import type { FilterOption } from './interface';

type FilterChipListProps = {
  options: FilterOption[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  /** 折りたたみ時に表示する件数 */
  initialShowCount: number;
};

/** 選択肢をトグルチップで並べる（sidebar / bottomsheet 用） */
export const FilterChipList = ({
  options,
  selectedIds,
  onToggle,
  initialShowCount,
}: FilterChipListProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const visibleOptions = isExpanded
    ? options
    : options.slice(0, initialShowCount);

  return (
    <div className={styles.chipContainer}>
      {visibleOptions.map((option) => {
        const isSelected = selectedIds.includes(option.id);
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onToggle(option.id)}
            className={styles.selectableChipClassName(isSelected)}
          >
            <span
              className={isSelected ? underlineLabelOnDark : underlineLabel}
            >
              {option.name}
            </span>
            {isSelected && (
              <X
                size={12}
                className={styles.chipRemoveIcon}
                aria-hidden="true"
              />
            )}
          </button>
        );
      })}
      {options.length > initialShowCount && (
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className={styles.showAllButton}
        >
          {isExpanded ? '閉じる' : `+${options.length - initialShowCount}`}
        </button>
      )}
    </div>
  );
};
