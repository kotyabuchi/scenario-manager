'use client';

import { useTransition } from 'react';
import { Calendar, ListBullets } from '@phosphor-icons/react/ssr';
import { useQueryStates } from 'nuqs';

import { searchParamsParsers } from '../../searchParams';
import { CalendarView } from '../CalendarView';
import { EmptyState } from '../EmptyState';
import { SessionList } from '../SessionList';
import { SessionLoadMore } from '../SessionLoadMore/SessionLoadMore';
import { useSessionResults } from '../useSessionResults';
import * as styles from './styles';

import { Select } from '@/components/elements/select/select';
import { ToggleGroup } from '@/components/elements/toggle-group/toggle-group';

import type { Route } from 'next';
import type { SelectValueChangeDetails } from '@/components/elements/select/select';
import type { ToggleItem } from '@/components/elements/toggle-group/toggle-group';
import type { MySessionWithRole, SearchResult } from '../../interface';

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
  const [isPending, startTransition] = useTransition();
  const [queryParams, setQueryParams] = useQueryStates(searchParamsParsers, {
    history: 'push',
    scroll: false,
    shallow: true,
    startTransition,
  });
  const scheduledFallback = {
    sessions: initialResult.sessions.filter(
      (session) => session.scheduleDate !== null,
    ),
    totalCount: initialResult.sessions.filter(
      (session) => session.scheduleDate !== null,
    ).length,
  };
  const unscheduledFallback = {
    sessions: initialResult.sessions.filter(
      (session) => session.scheduleDate === null,
    ),
    totalCount: initialResult.sessions.filter(
      (session) => session.scheduleDate === null,
    ).length,
  };
  const base = `/api/sessions/upcoming?sort=${queryParams.upcomingSort}`;
  const scheduled = useSessionResults(
    viewerId ?? 'anonymous',
    `scheduled:${queryParams.upcomingSort}`,
    `${base}&group=scheduled`,
    initialScheduledResult ?? scheduledFallback,
    fetcher,
  );
  const unscheduled = useSessionResults(
    viewerId ?? 'anonymous',
    `unscheduled:${queryParams.upcomingSort}`,
    `${base}&group=unscheduled`,
    initialUnscheduledResult ?? unscheduledFallback,
    fetcher,
  );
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
                void setQueryParams({ upcomingSort: value });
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
          {...(fetcher ? { fetcher } : {})}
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
          {scheduled.error && (
            <div role="alert">
              {scheduled.error}
              <button type="button" onClick={scheduled.retry}>
                再試行
              </button>
            </div>
          )}
          {scheduled.isLoading && <output>読み込み中</output>}
          {!scheduled.isLoading &&
          !scheduled.error &&
          scheduled.result.sessions.length === 0 ? (
            <EmptyState type="upcoming" />
          ) : (
            <SessionList
              sessions={scheduled.result.sessions}
              variant="my"
              getHref={getHref}
            />
          )}
          {scheduled.result.sessions.length < scheduled.result.totalCount && (
            <SessionLoadMore
              onClick={scheduled.loadMore}
              disabled={isPending}
              isLoading={scheduled.isLoading}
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
        {unscheduled.error && (
          <div role="alert">
            {unscheduled.error}
            <button type="button" onClick={unscheduled.retry}>
              再試行
            </button>
          </div>
        )}
        {unscheduled.isLoading && <output>読み込み中</output>}
        {!unscheduled.isLoading &&
        !unscheduled.error &&
        unscheduled.result.sessions.length === 0 ? (
          <p>日程未定のセッションはありません</p>
        ) : (
          <SessionList
            sessions={unscheduled.result.sessions}
            variant="my"
            getHref={getHref}
          />
        )}
        {unscheduled.result.sessions.length < unscheduled.result.totalCount && (
          <SessionLoadMore
            onClick={unscheduled.loadMore}
            disabled={isPending}
            isLoading={unscheduled.isLoading}
          />
        )}
      </section>
    </div>
  );
};
