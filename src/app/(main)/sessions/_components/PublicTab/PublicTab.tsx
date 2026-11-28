'use client';

import { useMemo } from 'react';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { useQueryStates } from 'nuqs';

import { buildApiQueryString, publicListQueryOptions } from '../../listQueries';
import { toListQuery } from '../../routeState';
import { DEFAULT_PUBLIC_PHASES, searchParamsParsers } from '../../searchParams';
import { EmptyState } from '../EmptyState';
import { SearchPanel } from '../SearchPanel';
import { SessionList } from '../SessionList';
import { SessionLoadMore } from '../SessionLoadMore/SessionLoadMore';
import { useInitialSessionListData } from '../useInitialSessionListData';
import * as styles from './styles';

import { SearchQueryLengthAlert } from '@/components/blocks/SearchQueryLengthAlert';
import { Select } from '@/components/elements/select/select';
import { useSearchQueryLengthError } from '@/hooks/useSearchQueryLengthError';
import { isSearchQueryTooLong } from '@/lib/searchQueryLength';

import type { Route } from 'next';
import type { SelectValueChangeDetails } from '@/components/elements/select/select';
import type {
  PublicSearchResult,
  PublicSortOption,
  ScenarioSystem,
} from '../../interface';
import type { SearchFormValues } from '../SearchPanel/schema';

const getPublicListQuery = (query: string) => {
  const listParams = new URLSearchParams(query);
  if (listParams.has('sort')) {
    listParams.set('publicSort', listParams.get('sort') ?? 'date_asc');
    listParams.delete('sort');
  }
  return toListQuery('/recruitments', listParams);
};

type PublicTabProps = {
  viewerId?: string | null;
  fetcher?: typeof fetch;
  systems: ScenarioSystem[];
  initialResult: PublicSearchResult;
  isLoggedIn?: boolean;
  initialParams: {
    systems: string[];
    phases: string[];
    dateFrom: string;
    dateTo: string;
    q: string;
  };
};

export const PublicTab = ({
  systems,
  initialResult,
  viewerId,
  fetcher,
  isLoggedIn = false,
}: PublicTabProps) => {
  const queryClient = useQueryClient();
  // nuqsで型安全にURL状態を管理
  const [queryParams, setQueryParams] = useQueryStates(searchParamsParsers, {
    history: 'push',
    scroll: false,
    shallow: true,
  });

  const currentParams = {
    systems: queryParams.systems,
    phases: queryParams.phases,
    dateFrom: queryParams.dateFrom ?? '',
    dateTo: queryParams.dateTo ?? '',
    q: queryParams.q,
  };
  const query = buildApiQueryString(currentParams, queryParams.publicSort);
  const { queryLengthErrorId, reportQueryLengthResult } =
    useSearchQueryLengthError(query);
  const options = publicListQueryOptions(viewerId ?? null, query, fetcher);
  const initialData = useInitialSessionListData(
    options.queryKey,
    () => initialResult,
  );
  const {
    data,
    isFetching,
    isFetchingNextPage,
    isError,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useInfiniteQuery({ ...options, initialData });
  const sessions = useMemo(
    () => data?.pages.flatMap((page) => page.sessions) ?? [],
    [data],
  );
  const totalCount = data?.pages.at(-1)?.totalCount ?? 0;
  const retry = () => void refetch({ cancelRefetch: false });
  const loadMore = () => void fetchNextPage({ cancelRefetch: false });

  const prefetchSearch = (nextQuery: string) => {
    const nextListQuery = getPublicListQuery(nextQuery);
    const isTooLong = isSearchQueryTooLong(nextListQuery.slice(1));
    reportQueryLengthResult(!isTooLong);
    if (isTooLong) return false;
    void queryClient.prefetchInfiniteQuery(
      publicListQueryOptions(viewerId ?? null, nextQuery, fetcher),
    );
    return true;
  };

  const handleSearch = (values: SearchFormValues) => {
    const next = {
      systems: values.systems,
      phases: values.phases,
      dateFrom: values.dateFrom || null,
      dateTo: values.dateTo || null,
      q: values.q ?? '',
    };
    if (!prefetchSearch(buildApiQueryString(next, queryParams.publicSort))) {
      return false;
    }
    void setQueryParams(next);
    return true;
  };
  const handleSortChange = (publicSort: PublicSortOption) => {
    if (!prefetchSearch(buildApiQueryString(currentParams, publicSort))) return;
    void setQueryParams({ publicSort });
  };
  const listQuery = getPublicListQuery(query);
  const hasActiveSearch =
    currentParams.systems.length > 0 ||
    currentParams.phases.length !== DEFAULT_PUBLIC_PHASES.length ||
    DEFAULT_PUBLIC_PHASES.some(
      (phase) => !currentParams.phases.includes(phase),
    ) ||
    currentParams.dateFrom !== '' ||
    currentParams.dateTo !== '' ||
    currentParams.q !== '';

  const handleReset = () => {
    void handleSearch({
      systems: [],
      phases: DEFAULT_PUBLIC_PHASES,
      dateFrom: '',
      dateTo: '',
      q: '',
    });
  };

  return (
    <div className={styles.publicWorkspace}>
      <SearchPanel
        systems={systems}
        selectedSystems={currentParams.systems}
        selectedPhases={currentParams.phases}
        dateFrom={currentParams.dateFrom}
        dateTo={currentParams.dateTo}
        scenarioName={currentParams.q}
        onSearch={handleSearch}
      />

      <div className={styles.contentArea_public}>
        <div className={styles.resultHeader}>
          <span className={styles.resultHeader_count}>
            {totalCount}件の募集
          </span>
          {totalCount > 0 && (
            <div className={styles.resultHeader_sortArea}>
              <span className={styles.resultHeader_sortLabel}>並び替え</span>
              <Select
                items={[
                  { value: 'date_asc', label: '開催日順' },
                  { value: 'created_desc', label: '新着順' },
                  { value: 'seats_desc', label: '残り席順' },
                ]}
                value={[queryParams.publicSort]}
                onValueChange={(
                  details: SelectValueChangeDetails<{
                    label: string;
                    value: string;
                  }>,
                ) => {
                  const val = details.value[0] as PublicSortOption | undefined;
                  if (val) handleSortChange(val);
                }}
                variant="minimal"
                aria-label="並び替え"
              />
            </div>
          )}
        </div>

        <SearchQueryLengthAlert failureId={queryLengthErrorId} />
        {isError && !isFetching && (
          <div role="alert">
            一覧を取得できませんでした。もう一度お試しください。
            <button type="button" onClick={retry}>
              再試行
            </button>
          </div>
        )}
        {isFetching && <output>読み込み中</output>}
        {!isFetching && !isError && sessions.length === 0 ? (
          <EmptyState
            type="public"
            isLoggedIn={isLoggedIn}
            {...(hasActiveSearch ? { onReset: handleReset } : {})}
          />
        ) : (
          <>
            <SessionList
              sessions={sessions}
              variant="public"
              getHref={(session) =>
                `/recruitments/${session.gameSessionId}${listQuery}` as Route
              }
            />

            {!hasNextPage && sessions.length > 0 && !isFetching && !isError && (
              <p className={styles.resultEnd}>すべての募集を表示しました</p>
            )}
            {hasNextPage && (
              <SessionLoadMore
                onClick={loadMore}
                disabled={isFetching}
                isLoading={isFetchingNextPage}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
};
