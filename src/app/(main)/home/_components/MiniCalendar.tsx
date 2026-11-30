'use client';

import { useId, useState } from 'react';
import { CaretLeft, CaretRight } from '@phosphor-icons/react/ssr';

import { SECTION_LOAD_ERROR } from '../messages';
import * as styles from '../styles';

import { Card } from '@/components/elements/card/card';
import { IconButton } from '@/components/elements/icon-button/icon-button';

import type { CalendarSessionDate } from '../interface';

type MiniCalendarProps = {
  /** サーバーで確定した日本時間の日付（YYYY-MM-DD） */
  today: string;
  sessionDates: CalendarSessionDate[] | null;
};

const DAY_LABELS = ['月', '火', '水', '木', '金', '土', '日'];
const DAYS_PER_WEEK = DAY_LABELS.length;
const CALENDAR_WEEKS = 6;

/** 開催日程がある日を示す月間カレンダー */
export const MiniCalendar = ({ today, sessionDates }: MiniCalendarProps) => {
  const monthHeadingId = useId();
  const [monthOffset, setMonthOffset] = useState(0);
  if (sessionDates === null) {
    return (
      <section
        aria-labelledby={monthHeadingId}
        className={styles.sidebarSection}
      >
        <h2 id={monthHeadingId} className={styles.sidebarHeading}>
          セッションカレンダー
        </h2>
        {/* biome-ignore lint/a11y/useSemanticElements: カレンダーの取得結果を段落で通知する */}
        <p role="status" className={styles.emptyStateText}>
          {SECTION_LOAD_ERROR}
        </p>
      </section>
    );
  }

  // JST の日付として渡された年月日を UTC 上の暦日として扱い、閲覧者のタイムゾーンに依存させない。
  const displayMonth = new Date(`${today}T00:00:00Z`);
  displayMonth.setUTCMonth(displayMonth.getUTCMonth() + monthOffset, 1);
  const year = displayMonth.getUTCFullYear();
  const month = displayMonth.getUTCMonth();
  const firstDay = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const leadingDays = (firstDay + DAYS_PER_WEEK - 1) % DAYS_PER_WEEK;
  const sessionDateSet = new Set(
    sessionDates.map(({ scheduleDate }) => scheduleDate),
  );
  const weeks = Array.from({ length: CALENDAR_WEEKS }, (_, week) => {
    const firstDateInWeek = 1 - leadingDays + week * DAYS_PER_WEEK;
    return DAY_LABELS.map(
      (_, day) => new Date(Date.UTC(year, month, firstDateInWeek + day)),
    );
  });

  return (
    <section
      aria-label="セッションカレンダー"
      className={styles.sidebarSection}
    >
      <div className={styles.calendar_header}>
        <h2
          id={monthHeadingId}
          aria-live="polite"
          className={styles.sidebarHeading}
        >
          {year}年{month + 1}月
        </h2>
        <IconButton
          type="button"
          variant="ghost"
          status="secondary"
          size="xs"
          aria-disabled={monthOffset === -1}
          onClick={() => {
            if (monthOffset > -1) setMonthOffset(monthOffset - 1);
          }}
          aria-label="前の月"
        >
          <CaretLeft aria-hidden="true" />
        </IconButton>
        <IconButton
          type="button"
          variant="ghost"
          status="secondary"
          size="xs"
          aria-disabled={monthOffset === 1}
          onClick={() => {
            if (monthOffset < 1) setMonthOffset(monthOffset + 1);
          }}
          aria-label="次の月"
        >
          <CaretRight aria-hidden="true" />
        </IconButton>
      </div>
      <Card elevation="flat" padding="sm">
        <table
          className={styles.calendar_table}
          aria-labelledby={monthHeadingId}
        >
          <thead>
            <tr>
              {DAY_LABELS.map((label) => (
                <th key={label} scope="col" className={styles.calendar_weekday}>
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week) => (
              <tr key={week[0]?.toISOString()}>
                {week.map((date) => {
                  const dateString = date.toISOString().slice(0, 10);
                  const cellMonth = date.getUTCMonth();
                  const cellDay = date.getUTCDate();
                  const isOutside = cellMonth !== month;
                  const isToday = dateString === today;
                  const hasSession = sessionDateSet.has(dateString);
                  return (
                    <td key={dateString}>
                      <time
                        dateTime={dateString}
                        aria-current={isToday ? 'date' : undefined}
                        className={styles.calendar_day({
                          isOutside,
                          isToday,
                          hasSession,
                        })}
                      >
                        <span aria-hidden="true">{cellDay}</span>
                        <span className={styles.srOnly}>
                          {cellMonth + 1}月{cellDay}日
                          {isToday ? '（今日）' : null}
                          {hasSession ? ' セッションあり' : null}
                        </span>
                        {hasSession ? (
                          <span
                            aria-hidden="true"
                            className={styles.calendar_sessionDot}
                          />
                        ) : null}
                      </time>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </section>
  );
};
