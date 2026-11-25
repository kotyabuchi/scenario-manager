'use client';

import { useEffect, useMemo, useState } from 'react';
import { CaretLeft, CaretRight } from '@phosphor-icons/react/ssr';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { parseAsString, useQueryStates } from 'nuqs';

import { useSessionListSession } from '../SessionListSession';
import * as styles from './styles';

import type { Route } from 'next';
import type { CalendarData, CalendarSession } from '../../interface';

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

const getFirstDayOfMonth = (year: number, month: number): number => {
  return new Date(year, month, 1).getDay();
};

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
  const revision = useSessionListSession()?.version ?? 0;
  const searchParams = useSearchParams();
  const returnParams = new URLSearchParams();
  for (const key of ['upcomingSort', 'view', 'month', 'day']) {
    const value = searchParams.get(key);
    if (value) returnParams.set(key, value);
  }
  const returnTo = `/sessions${returnParams.size ? `?${returnParams}` : ''}`;
  const [calendarQuery, setCalendarQuery] = useQueryStates(
    { month: parseAsString, day: parseAsString },
    { history: 'replace', scroll: false },
  );
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(calendarQuery.month ?? '');
  const currentYear = match ? Number(match[1]) : today.getFullYear();
  const currentMonth = match ? Number(match[2]) - 1 : today.getMonth();
  const selectedDate = calendarQuery.day;
  const setSelectedDate = (day: string | null) => {
    void setCalendarQuery({ day });
  };
  const [events, setEvents] = useState<{
    viewerId: string | null;
    year: number;
    month: number;
    items: CalendarItem[];
  } | null>(null);
  const [error, setError] = useState<{
    viewerId: string | null;
    year: number;
    month: number;
  } | null>(null);
  const [loading, setLoading] = useState(remote);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!remote) return;
    void retry;
    void revision;
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    fetcher(
      `/api/sessions/calendar?year=${currentYear}&month=${currentMonth + 1}`,
      { signal: controller.signal, cache: 'no-store' },
    )
      .then(async (response) => {
        if (!response.ok) throw new Error('calendar');
        return response.json() as Promise<CalendarData>;
      })
      .then((data) => {
        if (!controller.signal.aborted)
          setEvents({
            viewerId,
            year: currentYear,
            month: currentMonth,
            items: data.sessions,
          });
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError({ viewerId, year: currentYear, month: currentMonth });
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [remote, viewerId, currentYear, currentMonth, retry, revision, fetcher]);

  const isCurrentError =
    error?.viewerId === viewerId &&
    error.year === currentYear &&
    error.month === currentMonth;
  const isCurrentResult =
    events?.viewerId === viewerId &&
    events.year === currentYear &&
    events.month === currentMonth;
  const isCurrentLoading =
    remote && (loading || (!isCurrentResult && !isCurrentError));

  // セッションを日付ごとにグループ化
  const { scheduledSessions, unscheduledSessions } = useMemo(() => {
    const scheduled: Map<string, CalendarItem[]> = new Map();
    const unscheduled: CalendarItem[] = [];

    const visibleEvents =
      !loading &&
      !isCurrentError &&
      events?.viewerId === viewerId &&
      events.year === currentYear &&
      events.month === currentMonth
        ? events.items
        : [];
    for (const session of remote ? visibleEvents : sessions) {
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
  }, [
    sessions,
    remote,
    events,
    loading,
    isCurrentError,
    viewerId,
    currentYear,
    currentMonth,
  ]);

  // カレンダーの日付を生成
  const calendarDays = useMemo(() => {
    const daysInMonth = getDaysInMonth(currentYear, currentMonth);
    const firstDay = getFirstDayOfMonth(currentYear, currentMonth);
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
    for (let i = firstDay - 1; i >= 0; i--) {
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
    while (days.length < 42) {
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

  const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
  const calendarWeeks = Array.from(
    { length: calendarDays.length / 7 },
    (_, week) => calendarDays.slice(week * 7, week * 7 + 7),
  );

  // 選択された日付のセッション
  const selectedSessions = selectedDate
    ? (scheduledSessions.get(selectedDate) ?? [])
    : [];

  return (
    <div>
      <div className={styles.calendarContainer}>
        {isCurrentLoading && <output>カレンダーを読み込み中</output>}
        {isCurrentError && (
          <p role="alert">
            カレンダーを取得できませんでした。
            <button
              type="button"
              onClick={() => setRetry((value) => value + 1)}
            >
              再試行
            </button>
          </p>
        )}
        {remote &&
          !isCurrentLoading &&
          !isCurrentError &&
          isCurrentResult &&
          (events?.items.length ?? 0) === 0 && (
            <p>この期間に予定はありません</p>
          )}
        <div className={styles.calendarHeader}>
          <button
            type="button"
            className={styles.calendarNavButton}
            onClick={handlePrevMonth}
            aria-label="前月"
          >
            <CaretLeft size={20} />
          </button>
          <h2 className={styles.calendarTitle}>
            {currentYear}年{currentMonth + 1}月
          </h2>
          <button
            type="button"
            className={styles.calendarNavButton}
            onClick={handleNextMonth}
            aria-label="次月"
          >
            <CaretRight size={20} />
          </button>
        </div>

        <div className={styles.calendarGrid}>
          <div className={styles.calendarWeekHeader}>
            {weekdays.map((day) => (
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
                      dayIndex < 6 &&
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
                    `/sessions/${session.gameSessionId}?returnTo=${encodeURIComponent(returnTo)}` as Route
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
                    `/sessions/${session.gameSessionId}?returnTo=${encodeURIComponent(returnTo)}` as Route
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
