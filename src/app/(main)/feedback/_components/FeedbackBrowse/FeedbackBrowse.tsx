'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { MagnifyingGlass, Plus } from '@phosphor-icons/react/ssr';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQueryStates } from 'nuqs';
import { isNil } from 'ramda';

import { SessionLoadMore } from '../../../sessions/_components/SessionLoadMore/SessionLoadMore';
import {
  feedbackListKey,
  feedbackListQueryOptions,
} from '../../feedbackQueries';
import { buildFeedbackIndexHref } from '../../feedbackSearchUrl';
import {
  DEFAULT_FEEDBACK_FILTERS,
  getActiveFeedbackFilterCount,
  searchParamsParsers,
  serializeFeedbackSearchParams,
} from '../../searchParams';
import { FeedbackCard } from '../FeedbackCard';
import { FeedbackFilters } from '../FeedbackFilters';
import * as styles from './styles';

import {
  BrowsePanel,
  BrowsePanelHeader,
} from '@/components/blocks/BrowsePanel';
import { FeedbackModal } from '@/components/blocks/FeedbackModal';
import { FilterSheet } from '@/components/blocks/FilterSheet';
import { useTwoPaneState } from '@/components/blocks/TwoPaneLayout';
import { Button } from '@/components/elements/button/button';
import { Input } from '@/components/elements/input/input';
import { ToggleGroup } from '@/components/elements/toggle-group/toggle-group';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';

import type { FeedbackCounts, FeedbackSortOption } from '../../interface';

const SORT_OPTIONS = [
  { value: 'votes', item: '投票数順', label: '投票数順' },
  { value: 'newest', item: '新着順', label: '新着順' },
  { value: 'comments', item: 'コメント数順', label: 'コメント数順' },
] satisfies { value: FeedbackSortOption; item: string; label: string }[];

const SEARCH_DEBOUNCE_MS = 400;

type FeedbackBrowseProps = {
  viewerId: string | null;
  counts: FeedbackCounts | null;
  fetcher?: typeof fetch;
};

/** フィードバックの一覧と URL に同期した絞り込みを表示する。 */
export const FeedbackBrowse = ({
  viewerId,
  counts,
  fetcher,
}: FeedbackBrowseProps) => {
  const headingId = useId();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isDetailOpen, isListVisible, isWide } = useTwoPaneState();
  const wasDetailOpen = useRef(isDetailOpen);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [params, setParams] = useQueryStates(searchParamsParsers, {
    history: 'push',
    shallow: true,
    scroll: false,
  });
  const q = useDebouncedValue(params.q, SEARCH_DEBOUNCE_MS);
  const {
    data,
    isFetching,
    isPending,
    isError,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    refetch,
  } = useInfiniteQuery({
    ...feedbackListQueryOptions(viewerId, { ...params, q }, fetcher),
    enabled: isListVisible,
  });

  useEffect(() => {
    if (wasDetailOpen.current && !isDetailOpen) {
      // 詳細でのコメントや編集を、表示済みの一覧に反映する。
      void queryClient.invalidateQueries({ queryKey: feedbackListKey });
    }
    wasDetailOpen.current = isDetailOpen;
  }, [isDetailOpen, queryClient]);

  const canUseSheet = !isDetailOpen && isWide !== true;
  if (!canUseSheet && isSheetOpen) setIsSheetOpen(false);

  if (!isListVisible) return null;

  const activeFilterCount = getActiveFeedbackFilterCount(params);
  const filters = {
    counts,
    values: params,
    onChange: setParams,
    onClear: () => void setParams(DEFAULT_FEEDBACK_FILTERS),
  };
  const listQuery = serializeFeedbackSearchParams(params);
  const lastPage = data?.pages.at(-1);
  const totalCount = lastPage?.totalCount;
  const feedbacks = data?.pages.flatMap((page) => page.feedbacks) ?? [];
  const isLoading = isFetching || isPending || q !== params.q;
  const isSettled = !isLoading && !isError;
  const hasNoPosts = counts?.total === 0;

  const handlePostSuccess = () => {
    void queryClient.invalidateQueries({ queryKey: feedbackListKey });
    router.refresh();
  };

  return (
    <div className={isDetailOpen ? undefined : styles.layout}>
      {!isDetailOpen && isWide !== false ? (
        <div className={styles.filterColumn}>
          <FeedbackFilters {...filters} />
        </div>
      ) : null}
      <BrowsePanel layout="list" aria-labelledby={headingId}>
        <div className={styles.content}>
          <BrowsePanelHeader
            id={headingId}
            level={isDetailOpen ? 'h2' : 'h1'}
            layout="list"
            title={isDetailOpen ? '投稿一覧' : 'みんなのフィードバック'}
            {...(isDetailOpen
              ? {
                  actions: (
                    <Link
                      href={buildFeedbackIndexHref(listQuery)}
                      scroll={false}
                    >
                      一覧へ
                    </Link>
                  ),
                }
              : {
                  description: '投票の多い声から優先して対応します',
                  actions: (
                    <Button
                      type="button"
                      status="primary"
                      size="sm"
                      onClick={() => setIsModalOpen(true)}
                    >
                      <Plus size={16} weight="bold" aria-hidden="true" />
                      新規投稿
                    </Button>
                  ),
                })}
          />
          {!isDetailOpen ? (
            <>
              <div className={styles.controls}>
                {canUseSheet ? (
                  <div className={styles.narrowOnly}>
                    <FilterSheet
                      activeFilterCount={activeFilterCount}
                      totalCount={totalCount ?? 0}
                      open={isSheetOpen}
                      onOpenChange={setIsSheetOpen}
                      triggerAppearance="simple"
                    >
                      <FeedbackFilters {...filters} variant="sheet" />
                    </FilterSheet>
                  </div>
                ) : null}
                <ToggleGroup
                  aria-label="並び替え"
                  className={styles.sort}
                  items={SORT_OPTIONS}
                  value={params.sort}
                  onValueChange={({ value }) => {
                    const option = SORT_OPTIONS.find(
                      (item) => item.value === value,
                    );
                    if (!isNil(option)) void setParams({ sort: option.value });
                  }}
                />
              </div>
              <Input
                type="search"
                appearance="onPanel"
                aria-label="フィードバックを検索"
                placeholder="同じ要望がないか探す"
                value={params.q}
                onChange={(event) =>
                  void setParams(
                    { q: event.target.value },
                    { history: 'replace' },
                  )
                }
                prefix={<MagnifyingGlass size={16} aria-hidden="true" />}
                suffix={
                  <span className={styles.count} aria-live="polite">
                    {isNil(totalCount) ? null : `${totalCount}件`}
                  </span>
                }
              />
              <FeedbackModal
                open={isModalOpen}
                onOpenChange={({ open }) => setIsModalOpen(open)}
                onSuccess={handlePostSuccess}
              />
            </>
          ) : null}
          {isError && !isLoading ? (
            <div role="alert" className={styles.notice}>
              <p>一覧を取得できませんでした。もう一度お試しください。</p>
              <Button
                type="button"
                size="sm"
                onClick={() =>
                  void (isFetchNextPageError
                    ? fetchNextPage({ cancelRefetch: false })
                    : refetch({ cancelRefetch: false }))
                }
              >
                再試行
              </Button>
            </div>
          ) : null}
          {isLoading ? (
            <output className={styles.status}>読み込み中</output>
          ) : null}
          {isSettled && feedbacks.length === 0 ? (
            <div className={styles.notice}>
              <h2 className={styles.emptyTitle}>
                {hasNoPosts
                  ? 'まだフィードバックがありません'
                  : '条件に合うフィードバックはありません'}
              </h2>
              <p>
                {hasNoPosts
                  ? '最初のフィードバックを投稿しませんか？'
                  : '見つからなければ、新しく送ってください'}
              </p>
            </div>
          ) : null}
          {feedbacks.length > 0 ? (
            <div className={styles.cards}>
              {feedbacks.map((feedback) => (
                <FeedbackCard
                  key={feedback.feedbackId}
                  feedback={feedback}
                  viewerId={lastPage?.userId ?? null}
                  href={`/feedback/${feedback.feedbackId}${listQuery}`}
                />
              ))}
            </div>
          ) : null}
          {!hasNextPage && feedbacks.length > 0 && isSettled ? (
            <p className={styles.status}>
              すべてのフィードバックを表示しました
            </p>
          ) : null}
          {hasNextPage ? (
            <SessionLoadMore
              onClick={() => void fetchNextPage({ cancelRefetch: false })}
              disabled={isLoading}
              isLoading={isFetchingNextPage}
            />
          ) : null}
        </div>
      </BrowsePanel>
    </div>
  );
};
