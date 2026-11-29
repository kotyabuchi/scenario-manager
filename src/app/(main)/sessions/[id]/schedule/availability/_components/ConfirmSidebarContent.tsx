'use client';

import { useId, useLayoutEffect, useRef } from 'react';
import { Check, Minus, Trash } from '@phosphor-icons/react/ssr';
import { isNil } from 'ramda';

import * as styles from './styles';
import {
  formatCandidateSum,
  formatCoverageLabel,
  formatTimeBlockDateTimeRange,
} from './timeBlockPresentation';

import {
  BrowsePanel,
  BrowsePanelHeader,
} from '@/components/blocks/BrowsePanel';
import { isSameTimeBlock } from '@/lib/availability/timeBlockUtils';

import type {
  AvailabilityTimeBlockInput,
  RecommendationGroup,
  RecommendationItem,
} from '../interface';

type ConfirmSidebarContentProps = {
  groups: RecommendationGroup[];
  selectedTimeBlocks: AvailabilityTimeBlockInput[];
  onClickRecommendation: (item: RecommendationItem) => void;
  onRemoveTimeBlock: (index: number) => void;
  isPending?: boolean;
  emptyMessage?: string;
  errorMessage?: string | undefined;
};

export const ConfirmSidebarContent = ({
  groups,
  selectedTimeBlocks,
  onClickRecommendation,
  onRemoveTimeBlock,
  isPending = false,
  emptyMessage = 'スケジュールが不足しています。参加者の提出後におすすめ候補を表示します。',
  errorMessage,
}: ConfirmSidebarContentProps) => {
  const recommendationHeadingId = useId();
  const selectedHeadingId = useId();
  const selectedHeadingRef = useRef<HTMLHeadingElement>(null);
  const removeButtonRefs = useRef(new Map<string, HTMLButtonElement>());
  const pendingFocus = useRef<{
    removedStartAt: string;
    nextStartAt: string | undefined;
  }>(null);
  const items = groups.flatMap((group) => group.items);

  useLayoutEffect(() => {
    const request = pendingFocus.current;
    if (
      isNil(request) ||
      selectedTimeBlocks.some(
        ({ startAt }) => startAt === request.removedStartAt,
      )
    ) {
      return;
    }

    pendingFocus.current = null;
    const nextButton = isNil(request.nextStartAt)
      ? undefined
      : removeButtonRefs.current.get(request.nextStartAt);
    (nextButton ?? selectedHeadingRef.current)?.focus();
  }, [selectedTimeBlocks]);

  return (
    <div className={styles.sectionStack}>
      <BrowsePanel aria-labelledby={recommendationHeadingId}>
        <div className={styles.sectionStack}>
          <BrowsePanelHeader
            id={recommendationHeadingId}
            title="おすすめ候補"
            description="クリックで確定候補に追加 / 解除"
          />
          {items.length === 0 ? (
            <p className={styles.emptyState}>{emptyMessage}</p>
          ) : (
            <ul className={styles.sidebarList}>
              {items.map((item) => {
                const selectedCount = item.timeBlocks.filter((block) =>
                  selectedTimeBlocks.some((selected) =>
                    isSameTimeBlock(selected, block),
                  ),
                ).length;
                const state =
                  selectedCount === 0
                    ? 'default'
                    : selectedCount === item.timeBlocks.length
                      ? 'selected'
                      : 'partial';

                return (
                  <li key={item.recommendationId}>
                    <button
                      type="button"
                      className={styles.sidebarItemButton({ state })}
                      aria-pressed={
                        state === 'partial' ? 'mixed' : state === 'selected'
                      }
                      disabled={isPending}
                      onClick={() => onClickRecommendation(item)}
                    >
                      <span className={styles.sidebarItemMeta}>
                        <span className={styles.tagBadge({ tone: 'success' })}>
                          {formatCoverageLabel(item.coverage)}
                        </span>
                        <span>{formatCandidateSum(item)}</span>
                        <span
                          className={styles.recommendationCheck}
                          data-state={state}
                          aria-hidden="true"
                        >
                          {state === 'selected' ? (
                            <Check weight="bold" />
                          ) : null}
                          {state === 'partial' ? <Minus weight="bold" /> : null}
                        </span>
                      </span>
                      {item.timeBlocks.map((block) => (
                        <span
                          key={block.startAt}
                          className={styles.sidebarItemTitle}
                        >
                          {formatTimeBlockDateTimeRange(block).primary}
                        </span>
                      ))}
                      {item.reasonLabels.length > 0 ? (
                        <span className={styles.sidebarItemMeta}>
                          {item.reasonLabels.join('・')}
                        </span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {errorMessage ? (
            <p className={styles.recommendationError} role="alert">
              {errorMessage}
            </p>
          ) : null}
        </div>
      </BrowsePanel>

      <BrowsePanel aria-labelledby={selectedHeadingId} aria-busy={isPending}>
        <div className={styles.sectionStack}>
          <BrowsePanelHeader
            id={selectedHeadingId}
            headingRef={selectedHeadingRef}
            tabIndex={-1}
            title="選択中の日程"
          />
          {selectedTimeBlocks.length === 0 ? (
            <p className={styles.emptyState}>日程がまだ選択されていません。</p>
          ) : (
            <ul className={styles.timeBlockList}>
              {selectedTimeBlocks.map((block, index) => {
                const label = formatTimeBlockDateTimeRange(block);
                return (
                  <li
                    key={block.startAt}
                    className={styles.timeBlockListItem({ variant: 'confirm' })}
                  >
                    <div className={styles.timeBlockListItemMain}>
                      <p className={styles.sidebarItemTitle}>{label.primary}</p>
                      <p className={styles.timeBlockListItemSub}>
                        {label.secondary}
                      </p>
                    </div>
                    <button
                      type="button"
                      className={styles.miniButton}
                      aria-label={`${label.dateLabel} ${label.timeLabel.replace(' - ', 'から')}を削除`}
                      disabled={isPending}
                      ref={(button) => {
                        if (isNil(button)) {
                          removeButtonRefs.current.delete(block.startAt);
                        } else {
                          removeButtonRefs.current.set(block.startAt, button);
                        }
                      }}
                      onClick={() => {
                        pendingFocus.current = {
                          removedStartAt: block.startAt,
                          nextStartAt: selectedTimeBlocks[index + 1]?.startAt,
                        };
                        onRemoveTimeBlock(index);
                      }}
                    >
                      <Trash aria-hidden="true" size={16} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </BrowsePanel>
    </div>
  );
};
