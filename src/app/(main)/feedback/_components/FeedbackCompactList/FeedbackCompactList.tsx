import { useEffect, useId, useRef } from 'react';
import { ArrowLeft } from '@phosphor-icons/react/ssr';
import Link from 'next/link';

import { SessionLoadMore } from '../../../sessions/_components/SessionLoadMore/SessionLoadMore';
import { buildFeedbackIndexHref } from '../../feedbackSearchUrl';
import { FeedbackListSkeleton } from '../FeedbackListSkeleton';
import { FeedbackCompactRow } from './FeedbackCompactRow';
import { formatFilterSummary } from './filterSummary';
import * as styles from './styles';

import {
  BrowsePanel,
  BrowsePanelHeader,
} from '@/components/blocks/BrowsePanel';
import { Button } from '@/components/elements/button/button';
import { underlineLabel } from '@/styles/interaction';

import type { FeedbackWithUser } from '../../interface';

type FeedbackCompactListProps = {
  feedbacks: readonly FeedbackWithUser[];
  selectedFeedbackId?: string;
  listQuery: string;
  filters: Parameters<typeof formatFilterSummary>[0];
  isLoading?: boolean;
  isInitialLoading?: boolean;
  isLoadingMore?: boolean;
  onLoadMore?: () => void;
  onRetry?: () => void;
};

/** 詳細の横に、一覧と同じ検索結果を縮めて表示する。 */
export const FeedbackCompactList = ({
  feedbacks,
  selectedFeedbackId,
  listQuery,
  filters,
  isLoading = false,
  isInitialLoading = false,
  isLoadingMore = false,
  onLoadMore,
  onRetry,
}: FeedbackCompactListProps) => {
  const titleId = useId();
  const selectedRowRef = useRef<HTMLAnchorElement>(null);
  const visibleSelectedId = feedbacks.find(
    (feedback) => feedback.feedbackId === selectedFeedbackId,
  )?.feedbackId;

  useEffect(() => {
    if (visibleSelectedId) {
      selectedRowRef.current?.scrollIntoView?.({ block: 'nearest' });
    }
  }, [visibleSelectedId]);

  return (
    <BrowsePanel
      as="nav"
      layout="compact"
      aria-labelledby={titleId}
      fixedHeader={
        <div className={styles.header}>
          <BrowsePanelHeader
            id={titleId}
            title="フィードバック"
            layout="compact"
            actions={
              <Link
                href={buildFeedbackIndexHref(listQuery)}
                scroll={false}
                className={styles.backLink}
              >
                <ArrowLeft size={16} aria-hidden="true" />
                <span className={underlineLabel}>一覧へ</span>
              </Link>
            }
          />
          <p className={styles.summary}>{formatFilterSummary(filters)}</p>
        </div>
      }
    >
      {isInitialLoading ? (
        <FeedbackListSkeleton compact />
      ) : feedbacks.length > 0 || isLoading ? (
        <ul className={styles.rows} aria-busy={isLoading && !isLoadingMore}>
          {feedbacks.map((feedback) => {
            const isSelected = feedback.feedbackId === selectedFeedbackId;
            return (
              <FeedbackCompactRow
                key={feedback.feedbackId}
                feedback={feedback}
                listQuery={listQuery}
                isSelected={isSelected}
                {...(isSelected ? { ref: selectedRowRef } : {})}
              />
            );
          })}
        </ul>
      ) : null}
      {onLoadMore ? (
        <SessionLoadMore
          onClick={onLoadMore}
          disabled={isLoading}
          isLoading={isLoadingMore}
        />
      ) : null}
      {onRetry ? (
        <div role="alert" className={styles.notice}>
          <p>一覧を取得できませんでした。もう一度お試しください。</p>
          <Button type="button" size="sm" onClick={onRetry}>
            再試行
          </Button>
        </div>
      ) : null}
      {!isLoading && !onRetry && feedbacks.length === 0 ? (
        <p className={styles.notice}>条件に合うフィードバックはありません</p>
      ) : null}
    </BrowsePanel>
  );
};
