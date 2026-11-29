'use client';

import { useState } from 'react';
import { X } from '@phosphor-icons/react/ssr';
import { usePathname } from 'next/navigation';
import { isNil } from 'ramda';

import { SessionLoadMore } from '../../../sessions/_components/SessionLoadMore/SessionLoadMore';
import { SessionPagePanel } from '../../../sessions/_components/SessionPagePanel';
import { RecruitmentCard } from '../RecruitmentCard';
import {
  getRecruitmentFilterChips,
  RecruitmentFilters,
  removeChip,
} from '../RecruitmentFilters';
import { RecruitmentFilterSheet } from './RecruitmentFilterSheet';
import { RECRUITMENT_PAGE_HEADING } from './recruitmentPageHeading';
import * as styles from './styles';
import { useRecruitmentBrowse } from './useRecruitmentBrowse';

import { SearchQueryLengthAlert } from '@/components/blocks/SearchQueryLengthAlert';
import { Button } from '@/components/elements/button/button';
import { ToggleGroup } from '@/components/elements/toggle-group/toggle-group';

import type { Route } from 'next';
import type {
  PublicSortOption,
  ScenarioSystem,
} from '../../../sessions/interface';

type RecruitmentBrowseProps = {
  systems: ScenarioSystem[];
  viewerId?: string | null;
  fetcher?: typeof fetch;
};

const SORT_OPTIONS = [
  { value: 'date_asc', item: '開催日順', label: '開催日順' },
  { value: 'created_desc', item: '新着順', label: '新着順' },
  { value: 'seats_desc', item: '残り席順', label: '残り席順' },
] satisfies { value: PublicSortOption; item: string; label: string }[];

/** 絞り込みと募集の検索結果を表示する。 */
export const RecruitmentBrowse = ({
  systems,
  viewerId,
  fetcher,
}: RecruitmentBrowseProps) => {
  const pathname = usePathname();
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const {
    values,
    publicSort,
    listQuery,
    queryLengthErrorId,
    data,
    sessions,
    totalCount,
    isDetailOpen,
    isFetching,
    isLoading,
    isFetchingNextPage,
    isError,
    hasNextPage,
    retry,
    loadMore,
    handleSearch,
    handleSortChange,
    handleReset,
  } = useRecruitmentBrowse(viewerId, fetcher);

  const chips = getRecruitmentFilterChips(values, systems);
  const filters = {
    systems,
    values,
    onChange: handleSearch,
    onClear: handleReset,
  };
  const queryLengthAlert = (
    <SearchQueryLengthAlert failureId={queryLengthErrorId} />
  );
  const hasData = !isNil(data);
  const isSettled = !isFetching && !isError;

  return (
    <div className={styles.browse_layout({ isDetailOpen })}>
      {!isDetailOpen && (
        <div className={styles.browse_filterColumn}>
          <RecruitmentFilters {...filters} />
        </div>
      )}
      <div className={styles.browse_panel({ isDetailOpen })}>
        <SessionPagePanel
          {...RECRUITMENT_PAGE_HEADING}
          headingAction={
            <div
              className={isDetailOpen ? undefined : styles.browse_narrowOnly}
            >
              <RecruitmentFilterSheet
                {...filters}
                activeFilterCount={chips.length}
                totalCount={totalCount}
                open={isSheetOpen}
                onOpenChange={setIsSheetOpen}
                queryLengthAlert={isSheetOpen ? queryLengthAlert : null}
              />
            </div>
          }
        >
          <div className={styles.browse_results}>
            <div
              className={hasData ? styles.browse_resultHeader : styles.srOnly}
            >
              <span aria-live="polite" className={styles.browse_count}>
                {hasData ? `${totalCount}件` : null}
              </span>
              {hasData && totalCount > 0 && (
                <ToggleGroup
                  aria-label="並び替え"
                  className={styles.browse_sort}
                  items={SORT_OPTIONS}
                  value={publicSort}
                  onValueChange={({ value }) => {
                    const option = SORT_OPTIONS.find(
                      (option) => option.value === value,
                    );
                    if (!isNil(option)) handleSortChange(option.value);
                  }}
                />
              )}
            </div>
            {chips.length > 0 && (
              <div className={styles.browse_chips}>
                <span>条件</span>
                {chips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    className={styles.browse_chip}
                    aria-label={`${chip.label}の条件を外す`}
                    onClick={() => handleSearch(removeChip(values, chip))}
                  >
                    <span>{chip.label}</span>
                    <X size={14} aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}
            {!isSheetOpen && queryLengthAlert}
            {isError && !isFetching && (
              <div role="alert" className={styles.browse_notice}>
                <p>一覧を取得できませんでした。もう一度お試しください。</p>
                <Button type="button" size="sm" onClick={retry}>
                  再試行
                </Button>
              </div>
            )}
            {isLoading && (
              <output className={styles.browse_status}>読み込み中</output>
            )}
            {hasData && isSettled && sessions.length === 0 && (
              <div className={styles.browse_empty}>
                <h2 className={styles.browse_emptyTitle}>
                  条件に合う募集はありません
                </h2>
                <p>状態やゲームシステムの条件を外してみてください</p>
                {chips.length > 0 && (
                  <Button type="button" size="sm" onClick={handleReset}>
                    検索条件をクリア
                  </Button>
                )}
              </div>
            )}
            {sessions.length > 0 && (
              <div className={styles.browse_cards}>
                {sessions.map((session) => {
                  const detailPath = `/recruitments/${session.gameSessionId}`;
                  return (
                    <RecruitmentCard
                      key={session.gameSessionId}
                      session={session}
                      href={`${detailPath}${listQuery}` as Route}
                      isSelected={pathname === detailPath}
                    />
                  );
                })}
              </div>
            )}
            {!hasNextPage && sessions.length > 0 && isSettled && (
              <p className={styles.browse_status}>すべての募集を表示しました</p>
            )}
            {hasNextPage && (
              <SessionLoadMore
                onClick={loadMore}
                disabled={isFetching}
                isLoading={isFetchingNextPage}
              />
            )}
          </div>
        </SessionPagePanel>
      </div>
    </div>
  );
};
