'use client';

import { useMemo } from 'react';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { useQueryStates } from 'nuqs';

import {
  buildHistoryApiQueryString,
  historyListQueryOptions,
} from '../../listQueries';
import { toListQuery } from '../../routeState';
import { searchParamsParsers } from '../../searchParams';
import { EmptyState } from '../EmptyState';
import { FilterPanel } from '../FilterPanel';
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
  HistorySortOption,
  MySessionWithRole,
  RoleFilterValue,
  ScenarioSystem,
  SearchResult,
  StatusFilterValue,
} from '../../interface';

const getHistoryListQuery = (
  roles: RoleFilterValue[],
  statuses: StatusFilterValue[],
  systems: string[],
  sort: HistorySortOption,
) => {
  const listParams = new URLSearchParams();
  if (roles.length) listParams.set('roles', roles.join(','));
  if (statuses.length) listParams.set('statuses', statuses.join(','));
  if (systems.length) listParams.set('historySystems', systems.join(','));
  if (sort !== 'date_desc') listParams.set('historySort', sort);
  return toListQuery('/sessions/history', listParams);
};

type HistoryTabProps = {
  viewerId?: string | null;
  fetcher?: typeof fetch;
  systems: ScenarioSystem[];
  initialResult: SearchResult<MySessionWithRole>;
  initialRoles: RoleFilterValue[];
  initialStatuses: StatusFilterValue[];
  initialSystems: string[];
};

export const HistoryTab = ({
  systems,
  initialResult,
  viewerId,
  fetcher,
}: HistoryTabProps) => {
  const queryClient = useQueryClient();

  const [queryParams, setQueryParams] = useQueryStates(searchParamsParsers, {
    history: 'push',
    scroll: false,
    shallow: true,
  });

  const currentRoles = queryParams.roles.filter(
    (role): role is RoleFilterValue =>
      role === 'keeper' || role === 'player' || role === 'spectator',
  );
  const currentStatuses = queryParams.statuses.filter(
    (status): status is StatusFilterValue =>
      status === 'completed' || status === 'cancelled',
  );
  const currentSystems = queryParams.historySystems;
  const query = buildHistoryApiQueryString(
    currentRoles,
    currentStatuses,
    currentSystems,
    queryParams.historySort,
  );
  const { queryLengthErrorId, reportQueryLengthResult } =
    useSearchQueryLengthError(query);
  const options = historyListQueryOptions(viewerId ?? null, query, fetcher);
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

  const prefetchSearch = (
    roles: RoleFilterValue[],
    statuses: StatusFilterValue[],
    systems: string[],
    sort: HistorySortOption,
  ) => {
    const nextListQuery = getHistoryListQuery(roles, statuses, systems, sort);
    const isTooLong = isSearchQueryTooLong(nextListQuery.slice(1));
    reportQueryLengthResult(!isTooLong);
    if (isTooLong) return false;
    void queryClient.prefetchInfiniteQuery(
      historyListQueryOptions(
        viewerId ?? null,
        buildHistoryApiQueryString(roles, statuses, systems, sort),
        fetcher,
      ),
    );
    return true;
  };

  const handleFilterChange = (
    roles: RoleFilterValue[],
    statuses: StatusFilterValue[],
    historySystems: string[],
  ) => {
    if (
      !prefetchSearch(roles, statuses, historySystems, queryParams.historySort)
    )
      return;
    void setQueryParams({ roles, statuses, historySystems });
  };
  const handleSortChange = (historySort: HistorySortOption) => {
    if (
      !prefetchSearch(
        currentRoles,
        currentStatuses,
        currentSystems,
        historySort,
      )
    )
      return;
    void setQueryParams({ historySort });
  };
  const listQuery = getHistoryListQuery(
    currentRoles,
    currentStatuses,
    currentSystems,
    queryParams.historySort,
  );

  return (
    <>
      {/* フィルターパネルはタブバー直下（コンテンツエリアの外） */}
      <FilterPanel
        systems={systems}
        selectedRoles={currentRoles}
        selectedStatuses={currentStatuses}
        selectedSystems={currentSystems}
        onFilterChange={handleFilterChange}
      />

      <div className={styles.contentArea_history}>
        <div className={styles.resultHeader}>
          <span className={styles.resultHeader_count}>
            参加履歴: {totalCount}件
          </span>
          <div className={styles.resultHeader_sortArea}>
            <span className={styles.resultHeader_sortLabel}>並び替え</span>
            <Select
              items={[
                { value: 'date_desc', label: '新しい順' },
                { value: 'date_asc', label: '古い順' },
              ]}
              value={[queryParams.historySort]}
              onValueChange={(
                details: SelectValueChangeDetails<{
                  label: string;
                  value: string;
                }>,
              ) => {
                const val = details.value[0] as HistorySortOption | undefined;
                if (val) handleSortChange(val);
              }}
              variant="minimal"
            />
          </div>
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
          <EmptyState type="history" />
        ) : (
          <>
            <SessionList
              sessions={sessions}
              variant="my"
              getHref={(session) =>
                `/sessions/history/${session.gameSessionId}${listQuery}` as Route
              }
              showMeta
            />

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
    </>
  );
};
