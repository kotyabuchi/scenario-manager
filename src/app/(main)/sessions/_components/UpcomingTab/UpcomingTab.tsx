'use client';

import { useMemo } from 'react';
import { Calendar, ListBullets } from '@phosphor-icons/react/ssr';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { useQueryStates } from 'nuqs';
import { isNil } from 'ramda';

import { upcomingListQueryOptions } from '../../listQueries';
import { searchParamsParsers } from '../../searchParams';
import { CalendarView } from '../CalendarView';
import { EmptyState } from '../EmptyState';
import { SessionList } from '../SessionList';
import { SessionLoadMore } from '../SessionLoadMore/SessionLoadMore';
import { useInitialSessionListData } from '../useInitialSessionListData';
import * as styles from './styles';

import { Select } from '@/components/elements/select/select';
import { ToggleGroup } from '@/components/elements/toggle-group/toggle-group';

import type { Route } from 'next';
import type { SelectValueChangeDetails } from '@/components/elements/select/select';
import type { ToggleItem } from '@/components/elements/toggle-group/toggle-group';
import type {
  MySessionWithRole,
  SearchResult,
  UpcomingSortOption,
} from '../../interface';

type UpcomingTabProps = {
  viewerId?: string | null;
  fetcher?: typeof fetch;
  initialResult: SearchResult<MySessionWithRole>;
  initialScheduledResult?: SearchResult<MySessionWithRole>;
  initialUnscheduledResult?: SearchResult<MySessionWithRole>;
};

const viewToggleItems: ToggleItem[] = [
  { value: 'list', item: <ListBullets size={18} />, label: 'リスト表示' },
  { value: 'calendar', item: <Calendar size={18} />, label: 'カレンダー表示' },
];

export const UpcomingTab = ({
  initialResult,
  initialScheduledResult,
  initialUnscheduledResult,
  viewerId,
  fetcher,
}: UpcomingTabProps) => {
  const queryClient = useQueryClient();
  const [queryParams, setQueryParams] = useQueryStates(searchParamsParsers, {
    history: 'push',
    scroll: false,
    shallow: true,
  });
  const scheduledOptions = upcomingListQueryOptions(
    viewerId ?? null,
    queryParams.upcomingSort,
    'scheduled',
    fetcher,
  );
  const unscheduledOptions = upcomingListQueryOptions(
    viewerId ?? null,
    queryParams.upcomingSort,
    'unscheduled',
    fetcher,
  );
  const scheduledInitialData = useInitialSessionListData(
    scheduledOptions.queryKey,
    () => {
      if (!isNil(initialScheduledResult)) return initialScheduledResult;
      const sessions = initialResult.sessions.filter(
        (session) => !isNil(session.scheduleDate),
      );
      return { sessions, totalCount: sessions.length };
    },
  );
  const unscheduledInitialData = useInitialSessionListData(
    unscheduledOptions.queryKey,
    () => {
      if (!isNil(initialUnscheduledResult)) return initialUnscheduledResult;
      const sessions = initialResult.sessions.filter((session) =>
        isNil(session.scheduleDate),
      );
      return { sessions, totalCount: sessions.length };
    },
  );
  const scheduled = useInfiniteQuery({
    ...scheduledOptions,
    initialData: scheduledInitialData,
  });
  const unscheduled = useInfiniteQuery({
    ...unscheduledOptions,
    initialData: unscheduledInitialData,
  });
  const scheduledSessions = useMemo(
    () => scheduled.data?.pages.flatMap((page) => page.sessions) ?? [],
    [scheduled.data],
  );
  const unscheduledSessions = useMemo(
    () => unscheduled.data?.pages.flatMap((page) => page.sessions) ?? [],
    [unscheduled.data],
  );
  const handleSortChange = (upcomingSort: UpcomingSortOption) => {
    for (const group of ['scheduled', 'unscheduled'] as const) {
      void queryClient.prefetchInfiniteQuery(
        upcomingListQueryOptions(
          viewerId ?? null,
          upcomingSort,
          group,
          fetcher,
        ),
      );
    }
    void setQueryParams({ upcomingSort });
  };
  const returnParams = new URLSearchParams();
  if (queryParams.upcomingSort !== 'date_asc')
    returnParams.set('upcomingSort', queryParams.upcomingSort);
  if (queryParams.view !== 'list') returnParams.set('view', queryParams.view);
  if (queryParams.month) returnParams.set('month', queryParams.month);
  if (queryParams.day) returnParams.set('day', queryParams.day);
  const returnTo = `/sessions${returnParams.size ? `?${returnParams}` : ''}`;
  const getHref = (session: MySessionWithRole) =>
    `/sessions/${session.gameSessionId}?returnTo=${encodeURIComponent(returnTo)}` as Route;

  return (
    <div className={styles.contentArea_upcoming}>
      <div className={styles.resultHeader}>
        <ToggleGroup
          value={queryParams.view}
          onValueChange={(details) => {
            const view = details.value;
            if (view === 'list' || view === 'calendar')
              void setQueryParams({ view });
          }}
          items={viewToggleItems}
        />
        <div className={styles.resultHeader_sortArea}>
          <span className={styles.resultHeader_sortLabel}>
            各グループ内の並び替え
          </span>
          <Select
            items={[
              { value: 'date_asc', label: '開催日順' },
              { value: 'created_desc', label: '登録日順' },
            ]}
            value={[queryParams.upcomingSort]}
            onValueChange={(
              details: SelectValueChangeDetails<{
                label: string;
                value: string;
              }>,
            ) => {
              const value = details.value[0];
              if (value === 'date_asc' || value === 'created_desc')
                handleSortChange(value);
            }}
            variant="minimal"
            aria-label="各グループ内の並び替え"
          />
        </div>
      </div>
      {queryParams.view === 'calendar' ? (
        <CalendarView
          sessions={[]}
          remote
          viewerId={viewerId ?? null}
          {...(isNil(fetcher) ? {} : { fetcher })}
        />
      ) : (
        <section
          className={styles.sessionSection}
          aria-labelledby="scheduled-title"
        >
          <header className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle} id="scheduled-title">
              参加予定
            </h2>
            <span className={styles.sectionNote}>
              {queryParams.upcomingSort === 'created_desc'
                ? '登録日順'
                : '開催日順'}
            </span>
          </header>
          {scheduled.isError && !scheduled.isFetching && (
            <div role="alert">
              一覧を取得できませんでした。もう一度お試しください。
              <button
                type="button"
                onClick={() => void scheduled.refetch({ cancelRefetch: false })}
              >
                再試行
              </button>
            </div>
          )}
          {scheduled.isFetching && <output>読み込み中</output>}
          {!scheduled.isFetching &&
          !scheduled.isError &&
          scheduledSessions.length === 0 ? (
            <EmptyState type="upcoming" />
          ) : (
            <SessionList
              sessions={scheduledSessions}
              variant="my"
              getHref={getHref}
            />
          )}
          {scheduled.hasNextPage && (
            <SessionLoadMore
              onClick={() =>
                void scheduled.fetchNextPage({ cancelRefetch: false })
              }
              disabled={scheduled.isFetching}
              isLoading={scheduled.isFetchingNextPage}
            />
          )}
        </section>
      )}
      <section
        className={styles.sessionSection}
        aria-labelledby="unscheduled-title"
      >
        <header className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle} id="unscheduled-title">
            日程調整・募集中
          </h2>
          <span className={styles.sectionNote}>日程未定の卓</span>
        </header>
        {unscheduled.isError && !unscheduled.isFetching && (
          <div role="alert">
            一覧を取得できませんでした。もう一度お試しください。
            <button
              type="button"
              onClick={() => void unscheduled.refetch({ cancelRefetch: false })}
            >
              再試行
            </button>
          </div>
        )}
        {unscheduled.isFetching && <output>読み込み中</output>}
        {!unscheduled.isFetching &&
        !unscheduled.isError &&
        unscheduledSessions.length === 0 ? (
          <p>日程未定のセッションはありません</p>
        ) : (
          <SessionList
            sessions={unscheduledSessions}
            variant="my"
            getHref={getHref}
          />
        )}
        {unscheduled.hasNextPage && (
          <SessionLoadMore
            onClick={() =>
              void unscheduled.fetchNextPage({ cancelRefetch: false })
            }
            disabled={unscheduled.isFetching}
            isLoading={unscheduled.isFetchingNextPage}
          />
        )}
      </section>
    </div>
  );
};
