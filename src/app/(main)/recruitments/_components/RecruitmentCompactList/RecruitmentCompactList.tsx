'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ArrowLeft } from '@phosphor-icons/react/ssr';
import Link from 'next/link';
import { isNil } from 'ramda';

import { SessionLoadMore } from '../../../sessions/_components/SessionLoadMore/SessionLoadMore';
import { buildSessionListHref } from '../../../sessions/routeState';
import { RecruitmentFilterSheet } from '../RecruitmentBrowse/RecruitmentFilterSheet';
import { getRecruitmentFilterChips } from '../RecruitmentFilters/activeFilters';
import { formatFilterSummary } from './filterSummary';
import { RecruitmentCompactRow } from './RecruitmentCompactRow';
import * as styles from './styles';

import { Button } from '@/components/elements/button/button';
import { ScrollArea } from '@/components/elements/scroll-area';
import { underlineLabel } from '@/styles/interaction';

import type { ReactNode } from 'react';
import type {
  PublicSession,
  PublicSortOption,
} from '../../../sessions/interface';
import type { RecruitmentFiltersProps } from '../RecruitmentFilters';

type RecruitmentCompactListProps = {
  sessions: PublicSession[];
  selectedSessionId?: string;
  listQuery: string;
  filters: Omit<RecruitmentFiltersProps, 'variant'>;
  publicSort: PublicSortOption;
  totalCount: number;
  queryLengthAlert?: ReactNode;
  isLoading?: boolean;
  hasMore?: boolean;
  isLoadingMore?: boolean;
  onLoadMore?: () => void;
  onRetry?: () => void;
};

export const RecruitmentCompactList = ({
  sessions,
  selectedSessionId,
  listQuery,
  filters,
  publicSort,
  totalCount,
  queryLengthAlert,
  isLoading = false,
  hasMore = false,
  isLoadingMore = false,
  onLoadMore,
  onRetry,
}: RecruitmentCompactListProps) => {
  const titleId = useId();
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const selectedRowRef = useRef<HTMLAnchorElement>(null);
  const visibleSelectedId = sessions.find(
    (session) => session.gameSessionId === selectedSessionId,
  )?.gameSessionId;
  const { values, systems } = filters;
  const activeFilterCount = getRecruitmentFilterChips(values, systems).length;

  // 取得後に選択中の行が表示されたときや、別の詳細に切り替えたときに追従する。
  useEffect(() => {
    if (isNil(visibleSelectedId)) return;
    selectedRowRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [visibleSelectedId]);

  return (
    <nav aria-labelledby={titleId} className={styles.compactList_root}>
      <header className={styles.compactList_header}>
        <Link
          href={buildSessionListHref('/recruitments', listQuery)}
          className={styles.compactList_backLink}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span className={underlineLabel}>一覧に戻る</span>
        </Link>
        <div className={styles.compactList_titleRow}>
          <h2 id={titleId} className={styles.compactList_heading}>
            募集
          </h2>
          <RecruitmentFilterSheet
            {...filters}
            activeFilterCount={activeFilterCount}
            totalCount={totalCount}
            open={isSheetOpen}
            onOpenChange={setIsSheetOpen}
            queryLengthAlert={isSheetOpen ? queryLengthAlert : null}
          />
        </div>
        <p className={styles.compactList_summary}>
          {formatFilterSummary(values, systems, publicSort)}
        </p>
        {isSheetOpen ? null : queryLengthAlert}
      </header>

      <ScrollArea
        className={styles.compactList_body}
        viewportClassName={styles.compactList_viewport}
      >
        {sessions.length > 0 ? (
          <ul className={styles.compactList_rows}>
            {sessions.map((session) => {
              const isSelected = session.gameSessionId === selectedSessionId;
              return (
                <li key={session.gameSessionId}>
                  <RecruitmentCompactRow
                    session={session}
                    listQuery={listQuery}
                    isSelected={isSelected}
                    {...(isSelected ? { ref: selectedRowRef } : {})}
                  />
                </li>
              );
            })}
          </ul>
        ) : null}
        {hasMore && onLoadMore ? (
          <SessionLoadMore
            onClick={onLoadMore}
            disabled={isLoading}
            isLoading={isLoadingMore}
          />
        ) : null}
        {isLoading && !isLoadingMore ? (
          <output className={styles.compactList_notice}>読み込み中</output>
        ) : null}
        {onRetry ? (
          <div role="alert" className={styles.compactList_notice}>
            <p>一覧を取得できませんでした。もう一度お試しください。</p>
            <Button type="button" size="sm" onClick={onRetry}>
              再試行
            </Button>
          </div>
        ) : null}
        {!isLoading && !onRetry && sessions.length === 0 ? (
          <p className={styles.compactList_notice}>
            条件に合う募集はありません
          </p>
        ) : null}
      </ScrollArea>
    </nav>
  );
};
