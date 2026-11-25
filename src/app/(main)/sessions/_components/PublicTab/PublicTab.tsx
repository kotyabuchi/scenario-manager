'use client';

import { useTransition } from 'react';
import { useQueryStates } from 'nuqs';
import { isNil } from 'ramda';

import { DEFAULT_PUBLIC_PHASES, searchParamsParsers } from '../../searchParams';
import { EmptyState } from '../EmptyState';
import { SearchPanel } from '../SearchPanel';
import { SessionList } from '../SessionList';
import { SessionLoadMore } from '../SessionLoadMore/SessionLoadMore';
import { useSessionResults } from '../useSessionResults';
import * as styles from './styles';

import { Select } from '@/components/elements/select/select';

import type { Route } from 'next';
import type { SelectValueChangeDetails } from '@/components/elements/select/select';
import type {
  PublicSearchResult,
  PublicSortOption,
  ScenarioSystem,
} from '../../interface';
import type { SearchFormValues } from '../SearchPanel/schema';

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

// API用のクエリ文字列を構築
const buildApiQueryString = (
  params: {
    systems: string[];
    phases: string[];
    dateFrom?: string;
    dateTo?: string;
    q?: string;
  },
  sort: PublicSortOption,
): string => {
  const query = new URLSearchParams();

  if (params.systems.length > 0) {
    query.set('systems', params.systems.join(','));
  }

  if (params.phases.length > 0) {
    query.set('phases', params.phases.join(','));
  }

  if (!isNil(params.dateFrom) && params.dateFrom !== '') {
    query.set('dateFrom', params.dateFrom);
  }

  if (!isNil(params.dateTo) && params.dateTo !== '') {
    query.set('dateTo', params.dateTo);
  }

  if (!isNil(params.q) && params.q !== '') {
    query.set('q', params.q);
  }

  if (sort !== 'date_asc') {
    query.set('sort', sort);
  }

  const qs = query.toString();
  return qs ? `?${qs}` : '?';
};

export const PublicTab = ({
  systems,
  initialResult,
  viewerId,
  fetcher,
  isLoggedIn = false,
}: PublicTabProps) => {
  const [isPending, startTransition] = useTransition();

  // nuqsで型安全にURL状態を管理
  const [queryParams, setQueryParams] = useQueryStates(searchParamsParsers, {
    history: 'push',
    scroll: false,
    shallow: true,
    startTransition,
  });

  const currentParams = {
    systems: queryParams.systems,
    phases: queryParams.phases,
    dateFrom: queryParams.dateFrom ?? '',
    dateTo: queryParams.dateTo ?? '',
    q: queryParams.q,
  };
  const query = buildApiQueryString(currentParams, queryParams.publicSort);
  const {
    result: searchResult,
    isLoading,
    error,
    loadMore,
    retry,
  } = useSessionResults(
    viewerId ?? 'anonymous',
    `public:${query}`,
    `/api/sessions/search${query}`,
    initialResult,
    fetcher,
  );
  const handleSearch = async (values: SearchFormValues) => {
    await setQueryParams({
      systems: values.systems,
      phases: values.phases,
      dateFrom: values.dateFrom || null,
      dateTo: values.dateTo || null,
      q: values.q ?? '',
    });
  };
  const handleSortChange = async (publicSort: PublicSortOption) => {
    await setQueryParams({ publicSort });
  };
  const hasMore = searchResult.sessions.length < searchResult.totalCount;
  const returnParams = new URLSearchParams(query);
  if (returnParams.has('sort')) {
    returnParams.set('publicSort', returnParams.get('sort') ?? 'date_asc');
    returnParams.delete('sort');
  }
  const returnTo = `/recruitments${returnParams.size ? `?${returnParams}` : ''}`;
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
        dateFrom={currentParams.dateFrom ?? ''}
        dateTo={currentParams.dateTo ?? ''}
        scenarioName={currentParams.q ?? ''}
        onSearch={handleSearch}
      />

      <div className={styles.contentArea_public}>
        <div className={styles.resultHeader}>
          <span className={styles.resultHeader_count}>
            {searchResult.totalCount}件の募集
          </span>
          {searchResult.totalCount > 0 && (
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
          <EmptyState
            type="public"
            isLoggedIn={isLoggedIn}
            {...(hasActiveSearch ? { onReset: handleReset } : {})}
          />
        ) : (
          <>
            <SessionList
              sessions={searchResult.sessions}
              variant="public"
              getHref={(session) =>
                `/recruitments/${session.gameSessionId}?returnTo=${encodeURIComponent(returnTo)}` as Route
              }
            />

            {!hasMore &&
              searchResult.sessions.length > 0 &&
              !isLoading &&
              !error && (
                <p className={styles.resultEnd}>すべての募集を表示しました</p>
              )}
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
    </div>
  );
};
