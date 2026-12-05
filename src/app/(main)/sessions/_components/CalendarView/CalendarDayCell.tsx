import { useId } from 'react';
import Link from 'next/link';
import { isNil } from 'ramda';

import * as styles from './styles';

import { formatSessionDateLong } from '@/lib/sessionSchedule';

import type { Route } from 'next';
import type { RefCallback } from 'react';
import type {
  CalendarAvailabilityEntry,
  CalendarDay,
  CalendarSessionEntry,
} from '../../calendarMonth';
import type { toListQuery } from '../../routeState';

type CalendarDayCellProps = {
  day: CalendarDay;
  sessions: readonly CalendarSessionEntry[] | undefined;
  availability: readonly CalendarAvailabilityEntry[] | undefined;
  listQuery: ReturnType<typeof toListQuery>;
  highlightedRef: RefCallback<HTMLTableCellElement> | undefined;
};

export const CalendarDayCell = ({
  day,
  sessions = [],
  availability = [],
  listQuery,
  highlightedRef,
}: CalendarDayCellProps) => {
  const cellId = useId();
  const { dateKey, isCurrentMonth, isToday, isPast } = day;
  const hasEntries = sessions.length > 0 || availability.length > 0;
  const dateLabel = sessions.length > 0 ? formatSessionDateLong(dateKey) : '';

  return (
    <td
      ref={highlightedRef}
      className={styles.dayCell_surface}
      data-outside-month={!isCurrentMonth || undefined}
      data-past={isPast || undefined}
      data-has-entries={hasEntries || undefined}
      data-highlighted={!isNil(highlightedRef) || undefined}
    >
      <time
        className={styles.dayCell_number}
        dateTime={dateKey}
        aria-current={isToday ? 'date' : undefined}
      >
        {day.day}
      </time>
      {hasEntries ? (
        <ul className={styles.dayCell_entries}>
          {sessions.map(({ gameSessionId, title, timeLabel, startsAt }) => {
            const key = `${gameSessionId}-${startsAt}-${timeLabel}`;
            const dateId = `${cellId}-${key}-date`;
            const textId = `${cellId}-${key}-text`;

            return (
              <li key={key}>
                <Link
                  className={styles.dayCell_session}
                  href={`/sessions/${gameSessionId}${listQuery}` as Route}
                  prefetch={false}
                  aria-labelledby={`${dateId} ${textId}`}
                >
                  <span id={dateId} className={styles.srOnly}>
                    {dateLabel}
                  </span>
                  <span id={textId}>
                    {isNil(timeLabel) ? title : `${timeLabel} ${title}`}
                  </span>
                </Link>
              </li>
            );
          })}
          {availability.map(
            ({ gameSessionId, title, timeLabel, startAt, endAt }) => (
              <li key={`${gameSessionId}-${startAt}-${endAt}`}>
                <span className={styles.dayCell_availability}>
                  <span className={styles.srOnly}>{'出したスケジュール '}</span>
                  {`${title} ${timeLabel}`}
                </span>
              </li>
            ),
          )}
        </ul>
      ) : null}
    </td>
  );
};
