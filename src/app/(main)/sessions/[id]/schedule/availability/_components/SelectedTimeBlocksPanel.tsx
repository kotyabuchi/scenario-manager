'use client';

import { useLayoutEffect, useRef } from 'react';
import { Trash } from '@phosphor-icons/react/ssr';

import * as styles from './styles';
import {
  calcSelectedTimeBlocksTotalMinutes,
  formatMinutesLabel,
  formatTimeBlockDateTimeRange,
  getProgressStatus,
} from './timeBlockPresentation';

import { BrowsePanelHeader } from '@/components/blocks/BrowsePanel';

import type { AvailabilityTimeBlockInput } from '../interface';

type SelectedTimeBlocksPanelProps = {
  variant?: 'submit' | 'confirm';
  disabled?: boolean;
  timeBlocks: AvailabilityTimeBlockInput[];
  minPlaytimeMinutes: number | null;
  title?: string;
  emptyMessage?: string;
  onRemoveTimeBlock?: (index: number) => void;
  readOnly?: boolean;
};

export const SelectedTimeBlocksPanel = ({
  timeBlocks,
  minPlaytimeMinutes,
  title,
  variant = 'confirm',
  disabled = false,
  emptyMessage,
  onRemoveTimeBlock,
  readOnly = false,
}: SelectedTimeBlocksPanelProps) => {
  const isSubmit = variant === 'submit';
  const heading = title ?? (isSubmit ? 'あなたのスケジュール' : '選択中の日程');
  const emptyText =
    emptyMessage ??
    (isSubmit
      ? 'まだスケジュールがありません。'
      : '日程がまだ選択されていません。');
  const totalMinutes = calcSelectedTimeBlocksTotalMinutes(timeBlocks);
  const progressStatus = getProgressStatus(totalMinutes, minPlaytimeMinutes);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const removedIndex = useRef<number | null>(null);

  useLayoutEffect(() => {
    const index = removedIndex.current;
    if (index === null) return;
    removedIndex.current = null;

    const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>(
      '[data-remove-time-block]',
    );
    const target =
      buttons?.[Math.min(index, timeBlocks.length - 1)] ?? headingRef.current;
    target?.focus();
  }, [timeBlocks.length]);

  const handleRemove = (index: number) => {
    if (!onRemoveTimeBlock) return;
    removedIndex.current = index;
    onRemoveTimeBlock(index);
  };

  return (
    <div className={styles.selectedTimeBlocksPanel}>
      {isSubmit ? (
        <BrowsePanelHeader
          headingRef={headingRef}
          title={`${heading} ${timeBlocks.length}件`}
        />
      ) : (
        <div className={styles.selectedTimeBlocksSummary}>
          <div className={styles.selectedTimeBlocksSummaryRow}>
            <h2 ref={headingRef} tabIndex={-1} className={styles.cardTitle}>
              {heading}
            </h2>
            <span className={styles.progressBadge({ status: progressStatus })}>
              {minPlaytimeMinutes === null
                ? '最低時間未設定'
                : totalMinutes >= minPlaytimeMinutes
                  ? '最低時間達成'
                  : '時間不足'}
            </span>
          </div>

          <div
            className={styles.selectedTimeBlocksSummaryRow}
            aria-live="polite"
          >
            <span>
              合計 {formatMinutesLabel(totalMinutes)}
              {minPlaytimeMinutes === null
                ? ''
                : ` / 最低 ${formatMinutesLabel(minPlaytimeMinutes)}`}
            </span>
            <span className={styles.summaryValueStrong}>
              {timeBlocks.length}件
            </span>
          </div>
        </div>
      )}

      {timeBlocks.length === 0 ? (
        isSubmit ? (
          <p className={styles.helperText}>{emptyText}</p>
        ) : (
          <div className={styles.emptyState}>{emptyText}</div>
        )
      ) : (
        <ul ref={listRef} className={styles.timeBlockList}>
          {timeBlocks.map((block, index) => {
            const label = formatTimeBlockDateTimeRange(block);
            return (
              <li
                key={`${block.startAt}-${block.endAt}`}
                className={styles.timeBlockListItem({ variant })}
              >
                <div className={styles.timeBlockListItemMain}>
                  <p className={styles.timeBlockListItemLabel}>
                    <span>{label.dateLabel}</span>
                    <span className={styles.timeBlockListItemTimeGroup}>
                      <span>{label.timeLabel}</span>
                      <span className={styles.timeBlockListItemSub}>
                        （{label.secondary}）
                      </span>
                    </span>
                  </p>
                </div>

                {!readOnly ? (
                  <div className={styles.timeBlockListItemActions}>
                    <button
                      type="button"
                      data-remove-time-block
                      className={styles.miniButton}
                      aria-label={
                        isSubmit
                          ? `${label.dateLabel} ${label.timeLabel.replace(' - ', 'から')}を削除`
                          : '削除'
                      }
                      disabled={disabled}
                      onClick={() => handleRemove(index)}
                    >
                      <Trash size={14} />
                    </button>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
