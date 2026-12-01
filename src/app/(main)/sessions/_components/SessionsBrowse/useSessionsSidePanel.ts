import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useQueryStates } from 'nuqs';
import { isNil } from 'ramda';

import { canShiftCalendarMonth, parseCalendarMonth } from '../../calendarRange';
import {
  calendarQueryOptions,
  nextUpcomingSessionQueryOptions,
  upcomingListQueryOptions,
} from '../../listQueries';
import { upcomingSearchParamsParsers } from '../../searchParams';

import type { InfiniteData } from '@tanstack/react-query';
import type { CalendarData, UpcomingSessionPage } from '../../interface';

const selectCounts = ({ pages }: InfiniteData<UpcomingSessionPage>) => {
  const [page] = pages;
  return page
    ? { totalCount: page.totalCount, recruitingCount: page.recruitingCount }
    : undefined;
};

const selectMarkedDates = (data: CalendarData) => [
  ...new Set(
    data.sessions.flatMap(({ scheduleDate }) =>
      isNil(scheduleDate) ? [] : [scheduleDate.slice(0, 10)],
    ),
  ),
];

/** 左の列の件数・直近の日程・月の開催日を一覧と同じキャッシュから読む。 */
export const useSessionsSidePanel = (
  viewerId: string,
  serverToday: string,
  enabled: boolean,
  fetcher?: typeof fetch,
) => {
  const [params, setParams] = useQueryStates(upcomingSearchParamsParsers, {
    history: 'push',
    scroll: false,
    shallow: true,
  });
  const { data: scheduled } = useInfiniteQuery({
    ...upcomingListQueryOptions(
      viewerId,
      params.upcomingSort,
      'scheduled',
      fetcher,
    ),
    enabled,
    select: selectCounts,
  });
  const { data: unscheduled } = useInfiniteQuery({
    ...upcomingListQueryOptions(
      viewerId,
      params.upcomingSort,
      'unscheduled',
      fetcher,
    ),
    enabled,
    select: selectCounts,
  });
  const next = useQuery({
    ...nextUpcomingSessionQueryOptions(viewerId, fetcher),
    enabled,
  });
  const today = next.data?.today ?? serverToday;
  const month = isNil(parseCalendarMonth(params.month))
    ? today.slice(0, 7)
    : (params.month ?? today.slice(0, 7));
  const year = Number(month.slice(0, 4));
  const monthNumber = Number(month.slice(5, 7));
  const calendar = useQuery({
    ...calendarQueryOptions(viewerId, year, monthNumber, fetcher),
    enabled,
    select: selectMarkedDates,
  });

  const changeMonth = (delta: number) => {
    const target = new Date(Date.UTC(year, monthNumber - 1 + delta, 1));
    void setParams({ month: target.toISOString().slice(0, 7), day: null });
  };
  const recruiting = unscheduled?.recruitingCount;

  return {
    counts: {
      all:
        scheduled && unscheduled
          ? scheduled.totalCount + unscheduled.totalCount
          : undefined,
      scheduled: scheduled?.totalCount,
      adjusting:
        !isNil(unscheduled) && !isNil(recruiting)
          ? unscheduled.totalCount - recruiting
          : undefined,
      recruiting,
    },
    nextSession: next.data,
    isNextSessionError: next.isError,
    today,
    month,
    markedDates: calendar.isPlaceholderData ? [] : (calendar.data ?? []),
    isCalendarError: calendar.isError,
    onPreviousMonth: canShiftCalendarMonth(year, monthNumber, -1)
      ? () => changeMonth(-1)
      : undefined,
    onNextMonth: canShiftCalendarMonth(year, monthNumber, 1)
      ? () => changeMonth(1)
      : undefined,
  };
};
