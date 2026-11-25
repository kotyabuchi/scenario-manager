'use client';

import { useTransition } from 'react';
import { useQueryStates } from 'nuqs';

import { searchParamsParsers } from '../../searchParams';
import { EmptyState } from '../EmptyState';
import { FilterPanel } from '../FilterPanel';
import { SessionList } from '../SessionList';
import { SessionLoadMore } from '../SessionLoadMore/SessionLoadMore';
import { useSessionResults } from '../useSessionResults';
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
  const [isPending, startTransition] = useTransition();

  const [queryParams, setQueryParams] = useQueryStates(searchParamsParsers, {
    history: 'push',
    scroll: false,
    shallow: true,
    startTransition,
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
  const params = new URLSearchParams({ sort: queryParams.historySort });
  if (currentRoles.length) params.set('roles', currentRoles.join(','));
  if (currentStatuses.length) params.set('statuses', currentStatuses.join(','));
  if (currentSystems.length) params.set('systems', currentSystems.join(','));
  const query = params.toString();
  const {
    result: searchResult,
    isLoading,
    error,
    loadMore,
    retry,
  } = useSessionResults(
    viewerId ?? 'anonymous',
    `history:${query}`,
    `/api/sessions/history?${query}`,
    initialResult,
    fetcher,
  );
  const handleFilterChange = async (
    roles: RoleFilterValue[],
    statuses: StatusFilterValue[],
    historySystems: string[],
  ) => {
    await setQueryParams({ roles, statuses, historySystems });
  };
  const handleSortChange = async (historySort: HistorySortOption) => {
    await setQueryParams({ historySort });
  };
  const hasMore = searchResult.sessions.length < searchResult.totalCount;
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
            参加履歴: {searchResult.totalCount}件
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

        {error && (
          <div role="alert">
            {error}
            <button type="button" onClick={retry}>
              再試行
            </button>
          </div>
        )}
        {isLoading && <output>読み込み中</output>}
        {!isLoading && !error && searchResult.sessions.length === 0 ? (
          <EmptyState type="history" />
        ) : (
          <>
            <SessionList
              sessions={searchResult.sessions}
              variant="my"
              getHref={(session) =>
                `/sessions/${session.gameSessionId}?returnTo=${encodeURIComponent(returnTo)}` as Route
              }
              showMeta
            />

            {hasMore && (
              <SessionLoadMore
                onClick={loadMore}
                disabled={isPending}
                isLoading={isLoading}
              />
            )}
          </>
        )}
      </div>
    </>
  );
};
