'use client';

import { useMemo } from 'react';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { useQueryStates } from 'nuqs';

import {
  buildHistoryApiQueryString,
  historyListQueryOptions,
} from '../../listQueries';
import { searchParamsParsers } from '../../searchParams';
import { EmptyState } from '../EmptyState';
import { FilterPanel } from '../FilterPanel';
import { SessionList } from '../SessionList';
import { SessionLoadMore } from '../SessionLoadMore/SessionLoadMore';
import { useInitialSessionListData } from '../useInitialSessionListData';
import * as styles from './styles';

import { Select } from '@/components/elements/select/select';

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

  const handleFilterChange = (
    roles: RoleFilterValue[],
    statuses: StatusFilterValue[],
    historySystems: string[],
  ) => {
    void queryClient.prefetchInfiniteQuery(
      historyListQueryOptions(
        viewerId ?? null,
        buildHistoryApiQueryString(
          roles,
          statuses,
          historySystems,
          queryParams.historySort,
        ),
        fetcher,
      ),
    );
    void setQueryParams({ roles, statuses, historySystems });
  };
  const handleSortChange = (historySort: HistorySortOption) => {
    void queryClient.prefetchInfiniteQuery(
      historyListQueryOptions(
        viewerId ?? null,
        buildHistoryApiQueryString(
          currentRoles,
          currentStatuses,
          currentSystems,
          historySort,
        ),
        fetcher,
      ),
    );
    void setQueryParams({ historySort });
  };
  const returnParams = new URLSearchParams();
  if (currentRoles.length) returnParams.set('roles', currentRoles.join(','));
  if (currentStatuses.length)
    returnParams.set('statuses', currentStatuses.join(','));
  if (currentSystems.length)
    returnParams.set('historySystems', currentSystems.join(','));
  if (queryParams.historySort !== 'date_desc')
    returnParams.set('historySort', queryParams.historySort);
  const returnTo = `/sessions/history${returnParams.size ? `?${returnParams}` : ''}`;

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
                `/sessions/${session.gameSessionId}?returnTo=${encodeURIComponent(returnTo)}` as Route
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
