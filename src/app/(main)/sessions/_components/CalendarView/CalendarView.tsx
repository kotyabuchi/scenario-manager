'use client';

import { useMemo } from 'react';
import { CaretLeft, CaretRight } from '@phosphor-icons/react/ssr';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useQueryStates } from 'nuqs';

import {
  CALENDAR_CELL_COUNT,
  DAYS_PER_WEEK,
  getCalendarLeadingDays,
} from '../../calendarRange';
import { calendarQueryOptions } from '../../listQueries';
import { toListQuery } from '../../routeState';
import {
  serializeUpcomingSearchParams,
  upcomingSearchParamsParsers,
} from '../../searchParams';
import * as styles from './styles';

import { useTwoPaneState } from '@/components/blocks/TwoPaneLayout';
import { IconButton } from '@/components/elements/icon-button/icon-button';

import type { Route } from 'next';
import type { CalendarSession } from '../../interface';

type CalendarItem = Pick<
  CalendarSession,
  'gameSessionId' | 'sessionName' | 'sessionPhase' | 'scheduleDate'
>;
type CalendarViewProps = {
  sessions: CalendarItem[];
  remote?: boolean;
  fetcher?: typeof fetch;
  viewerId?: string | null;
};

const getDaysInMonth = (year: number, month: number): number => {
  return new Date(year, month + 1, 0).getDate();
};

const WEEKDAYS = ['月', '火', '水', '木', '金', '土', '日'];

const formatDate = (year: number, month: number, day: number): string => {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
};

const isSameDay = (date1: Date, date2: Date): boolean => {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
};

export const CalendarView = ({
  sessions,
  remote = false,
  fetcher = fetch,
  viewerId = null,
}: CalendarViewProps) => {
  const { isListVisible } = useTwoPaneState();
  const todayParts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const parts = Object.fromEntries(
    todayParts.map((part) => [part.type, part.value]),
  );
  const today = new Date(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
  );
  const [calendarQuery, setCalendarQuery] = useQueryStates(
    upcomingSearchParamsParsers,
    { history: 'replace', scroll: false, shallow: true },
  );
  const listQuery = toListQuery(
    '/sessions',
    serializeUpcomingSearchParams(calendarQuery),
  );
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(calendarQuery.month ?? '');
  const currentYear = match ? Number(match[1]) : today.getFullYear();
  const currentMonth = match ? Number(match[2]) - 1 : today.getMonth();
  const selectedDate = calendarQuery.day;
  const setSelectedDate = (day: string | null) => {
    void setCalendarQuery({ day });
  };
  const { data, isFetching, isError, isPlaceholderData, refetch } = useQuery({
    ...calendarQueryOptions(viewerId, currentYear, currentMonth + 1, fetcher),
    enabled: remote && isListVisible,
  });
  // 前月の予定は、日付が重なる月またぎのセルにも表示しない。
  const remoteSessions = isPlaceholderData ? undefined : data?.sessions;
  const visibleSessions = remote ? remoteSessions : sessions;

  // セッションを日付ごとにグループ化
  const { scheduledSessions, unscheduledSessions } = useMemo(() => {
    const scheduled: Map<string, CalendarItem[]> = new Map();
    const unscheduled: CalendarItem[] = [];

    for (const session of visibleSessions ?? []) {
      const scheduleDate = session.scheduleDate;
      if (scheduleDate) {
        const dateKey = scheduleDate.slice(0, 10);
        const existing = scheduled.get(dateKey) ?? [];
        existing.push(session);
        scheduled.set(dateKey, existing);
      } else {
        unscheduled.push(session);
      }
    }

    return { scheduledSessions: scheduled, unscheduledSessions: unscheduled };
  }, [visibleSessions]);

  // カレンダーの日付を生成
  const calendarDays = useMemo(() => {
    const daysInMonth = getDaysInMonth(currentYear, currentMonth);
    const leadingDays = getCalendarLeadingDays(currentYear, currentMonth + 1);
    const days: {
      day: number;
      isCurrentMonth: boolean;
      isToday: boolean;
      dateKey: string;
    }[] = [];

    // 前月の日付を埋める
    const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
    const daysInPrevMonth = getDaysInMonth(prevYear, prevMonth);
    for (let i = leadingDays - 1; i >= 0; i--) {
      const day = daysInPrevMonth - i;
      days.push({
        day,
        isCurrentMonth: false,
        isToday: false,
        dateKey: formatDate(prevYear, prevMonth, day),
      });
    }

    // 当月の日付
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentYear, currentMonth, day);
      days.push({
        day,
        isCurrentMonth: true,
        isToday: isSameDay(date, today),
        dateKey: formatDate(currentYear, currentMonth, day),
      });
    }

    // 次月の日付を埋める（6行 × 7日 = 42日分になるまで）
    const nextMonth = currentMonth === 11 ? 0 : currentMonth + 1;
    const nextYear = currentMonth === 11 ? currentYear + 1 : currentYear;
    let nextDay = 1;
    while (days.length < CALENDAR_CELL_COUNT) {
      days.push({
        day: nextDay,
        isCurrentMonth: false,
        isToday: false,
        dateKey: formatDate(nextYear, nextMonth, nextDay),
      });
      nextDay++;
    }

    return days;
  }, [currentYear, currentMonth, today]);

  const changeMonth = (delta: number) => {
    const next = new Date(Date.UTC(currentYear, currentMonth + delta, 1));
    const month = `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, '0')}`;
    void setCalendarQuery({ month, day: null });
  };
  const handlePrevMonth = () => changeMonth(-1);
  const handleNextMonth = () => changeMonth(1);

  const calendarWeeks = Array.from(
    { length: calendarDays.length / DAYS_PER_WEEK },
    (_, week) =>
      calendarDays.slice(week * DAYS_PER_WEEK, (week + 1) * DAYS_PER_WEEK),
  );

  // 選択された日付のセッション
  const selectedSessions = selectedDate
    ? (scheduledSessions.get(selectedDate) ?? [])
    : [];

  return (
    <div>
      <div className={styles.calendarContainer}>
        {remote && isFetching && <output>カレンダーを読み込み中</output>}
        {remote && isError && !isFetching && (
          <p role="alert">
            カレンダーを取得できませんでした。
            <button
              type="button"
              onClick={() => void refetch({ cancelRefetch: false })}
            >
              再試行
            </button>
          </p>
        )}
        {remote && !isFetching && !isError && visibleSessions?.length === 0 && (
          <p>この期間に予定はありません</p>
        )}
        <div className={styles.calendarHeader}>
          <IconButton
            type="button"
            variant="ghost"
            status="secondary"
            size="xs"
            onClick={handlePrevMonth}
            aria-label="前月"
          >
            <CaretLeft aria-hidden />
          </IconButton>
          <h2 className={styles.calendarTitle}>
            {currentYear}年{currentMonth + 1}月
          </h2>
          <IconButton
            type="button"
            variant="ghost"
            status="secondary"
            size="xs"
            className={styles.calendarNextMonth}
            onClick={handleNextMonth}
            aria-label="次月"
          >
            <CaretRight aria-hidden />
          </IconButton>
        </div>

        <div className={styles.calendarGrid}>
          <div className={styles.calendarWeekHeader}>
            {WEEKDAYS.map((day) => (
              <div key={day} className={styles.calendarWeekDay}>
                {day}
              </div>
            ))}
          </div>

          {calendarWeeks.map((week) => (
            <div className={styles.calendarWeek} key={week[0]?.dateKey ?? ''}>
              {week.map((dayInfo, dayIndex) => {
                const daySessions =
                  scheduledSessions.get(dayInfo.dateKey) ?? [];
                const isSelected = selectedDate === dayInfo.dateKey;

                return (
                  <button
                    key={dayInfo.dateKey}
                    type="button"
                    className={styles.calendarDay({
                      isCurrentMonth: dayInfo.isCurrentMonth,
                      isToday: dayInfo.isToday,
                      isSelected,
                    })}
                    data-join-prev={
                      !dayInfo.isCurrentMonth &&
                      dayIndex > 0 &&
                      !week[dayIndex - 1]?.isCurrentMonth
                    }
                    data-join-next={
                      !dayInfo.isCurrentMonth &&
                      dayIndex < DAYS_PER_WEEK - 1 &&
                      !week[dayIndex + 1]?.isCurrentMonth
                    }
                    onClick={() =>
                      setSelectedDate(isSelected ? null : dayInfo.dateKey)
                    }
                  >
                    <span
                      className={styles.calendarDayNumber({
                        isCurrentMonth: dayInfo.isCurrentMonth,
                        isToday: dayInfo.isToday,
                      })}
                    >
                      {dayInfo.day}
                    </span>
                    {daySessions.length > 0 && (
                      <div className={styles.calendar_sessionDots}>
                        {daySessions.slice(0, 2).map((session) => (
                          <span
                            key={session.gameSessionId}
                            className={styles.calendarSessionDot}
                          >
                            {session.sessionName.slice(0, 4)}
                          </span>
                        ))}
                        {daySessions.length > 2 && (
                          <span className={styles.calendarSessionDot}>
                            +{daySessions.length - 2}
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* 選択した日付のセッション一覧 */}
        {selectedDate && selectedSessions.length > 0 && (
          <div className={styles.calendarUnscheduledSection}>
            <h3 className={styles.calendarUnscheduledTitle}>
              {selectedDate.replace(/-/g, '/')}のセッション
            </h3>
            <div className={styles.calendarUnscheduledList}>
              {selectedSessions.map((session) => (
                <Link
                  key={session.gameSessionId}
                  href={
                    `/sessions/${session.gameSessionId}${listQuery}` as Route
                  }
                  className={styles.calendarSessionDot}
                >
                  {session.sessionName}
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* 日程未確定セッション */}
        {unscheduledSessions.length > 0 && (
          <div className={styles.calendarUnscheduledSection}>
            <h3 className={styles.calendarUnscheduledTitle}>
              日程未確定のセッション: {unscheduledSessions.length}件
            </h3>
            <div className={styles.calendarUnscheduledList}>
              {unscheduledSessions.map((session) => (
                <Link
                  key={session.gameSessionId}
                  href={
                    `/sessions/${session.gameSessionId}${listQuery}` as Route
                  }
                  className={styles.calendarUnscheduledItem}
                >
                  {session.sessionName}（
                  {session.sessionPhase === 'RECRUITING' ? '募集中' : '準備中'}
                  ）
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
