import { useCallback } from 'react';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useQueryStates } from 'nuqs';
import { isNil } from 'ramda';

import { getCalendarMarkedDates } from '../../calendarMonth';
import {
  canShiftCalendarMonth,
  getCalendarRange,
  parseCalendarMonth,
} from '../../calendarRange';
import {
  calendarQueryOptions,
  nextUpcomingSessionQueryOptions,
  upcomingListQueryOptions,
} from '../../listQueries';
import { upcomingSearchParamsParsers } from '../../searchParams';

import type { InfiniteData } from '@tanstack/react-query';
import type { CalendarData, UpcomingSessionPage } from '../../interface';

const selectCounts = ({ pages }: InfiniteData<UpcomingSessionPage>) => {
  const page = pages.at(-1);
  return page
    ? { totalCount: page.totalCount, recruitingCount: page.recruitingCount }
    : undefined;
};

/** 左の列の件数・直近の日程・月の開催日を一覧と同じキャッシュから読む。 */
export const useSessionsSidePanel = (
  viewerId: string,
  serverToday: string,
  showSidebar: boolean,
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
    enabled: showSidebar,
    select: selectCounts,
  });
  const { data: unscheduled } = useInfiniteQuery({
    ...upcomingListQueryOptions(
      viewerId,
      params.upcomingSort,
      'unscheduled',
      fetcher,
    ),
    enabled: showSidebar,
    select: selectCounts,
  });
  const filteredGroup =
    params.group === 'adjusting' || params.group === 'recruiting'
      ? params.group
      : null;
  const { data: filtered } = useInfiniteQuery({
    ...upcomingListQueryOptions(
      viewerId,
      params.upcomingSort,
      filteredGroup ?? 'unscheduled',
      fetcher,
    ),
    enabled: showSidebar && !isNil(filteredGroup),
    select: selectCounts,
  });
  const next = useQuery({
    ...nextUpcomingSessionQueryOptions(viewerId, fetcher),
    enabled: showSidebar,
  });
  const today = next.data?.today ?? serverToday;
  const month = isNil(parseCalendarMonth(params.month))
    ? today.slice(0, 7)
    : (params.month ?? today.slice(0, 7));
  const year = Number(month.slice(0, 4));
  const monthNumber = Number(month.slice(5, 7));
  const selectCalendarDates = useCallback(
    ({ sessions }: CalendarData) =>
      getCalendarMarkedDates(sessions, getCalendarRange(year, monthNumber)),
    [year, monthNumber],
  );
  const calendar = useQuery({
    ...calendarQueryOptions(viewerId, year, monthNumber, fetcher),
    enabled: showSidebar,
    select: selectCalendarDates,
  });

  const changeMonth = (delta: number) => {
    const target = new Date(Date.UTC(year, monthNumber - 1 + delta, 1));
    void setParams({ month: target.toISOString().slice(0, 7), day: null });
  };
  const unfilteredRecruiting = unscheduled?.recruitingCount;
  const unfilteredAdjusting =
    !isNil(unscheduled) && !isNil(unfilteredRecruiting)
      ? unscheduled.totalCount - unfilteredRecruiting
      : undefined;
  const adjusting =
    filteredGroup === 'adjusting'
      ? (filtered?.totalCount ?? unfilteredAdjusting)
      : unfilteredAdjusting;
  const recruiting =
    filteredGroup === 'recruiting'
      ? (filtered?.totalCount ?? unfilteredRecruiting)
      : unfilteredRecruiting;

  return {
    group: params.group,
    counts: {
      all:
        !isNil(scheduled) && !isNil(unscheduled)
          ? scheduled.totalCount + unscheduled.totalCount
          : undefined,
      scheduled: scheduled?.totalCount,
      adjusting,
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
