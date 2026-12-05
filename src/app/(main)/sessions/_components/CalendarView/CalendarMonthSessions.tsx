import { useId } from 'react';

import { getUpcomingSectionTitle } from '../../upcomingGroups';
import { SessionCompactGroup } from '../SessionCompactList/SessionCompactGroup';
import { SessionCompactRow } from '../SessionCompactList/SessionCompactRow';
import { SessionCompactRowsSkeleton } from '../SessionCompactList/SessionCompactRowsSkeleton';
import * as compactStyles from '../SessionCompactList/styles';
import * as styles from './styles';

import type { ComponentProps } from 'react';
import type { getCalendarMonthSessions } from '../../calendarMonth';

type CalendarMonthSessionsProps = {
  listQuery: string;
  scheduled:
    | {
        rows: ReturnType<typeof getCalendarMonthSessions>;
        isLoading: boolean;
        isEmpty: boolean;
      }
    | undefined;
  unscheduled:
    | Pick<ComponentProps<typeof SessionCompactGroup>, 'group' | 'query'>
    | undefined;
};

/** 月の確定日程と、日程調整・募集中のセッションを組ごとに表示する。 */
export const CalendarMonthSessions = ({
  listQuery,
  scheduled,
  unscheduled,
}: CalendarMonthSessionsProps) => {
  const headingId = useId();
  const scheduledTitle = getUpcomingSectionTitle('scheduled');
  const asideClassName = unscheduled
    ? styles.monthSessions_aside
    : `${styles.monthSessions_aside} ${styles.monthSessions_desktopOnly}`;

  return (
    <aside aria-labelledby={headingId} className={asideClassName}>
      <h2 id={headingId} className={styles.calendar_title}>
        この月のセッション
      </h2>
      {scheduled ? (
        <section
          aria-label={scheduledTitle}
          className={`${compactStyles.compactGroup_section} ${styles.monthSessions_desktopOnly}`}
        >
          <h3 className={compactStyles.compactGroup_heading}>
            {scheduledTitle}
          </h3>
          {scheduled.isLoading ? <SessionCompactRowsSkeleton /> : null}
          {scheduled.rows.length > 0 ? (
            <ul className={compactStyles.compactList_rows}>
              {scheduled.rows.map(({ session, date }) => (
                <li key={session.gameSessionId}>
                  <SessionCompactRow
                    session={session}
                    date={date}
                    listQuery={listQuery}
                  />
                </li>
              ))}
            </ul>
          ) : null}
          {scheduled.isEmpty ? (
            <p className={compactStyles.compactList_notice}>
              この月に日程が決まったセッションはありません
            </p>
          ) : null}
        </section>
      ) : null}
      {unscheduled ? (
        <SessionCompactGroup
          key={unscheduled.group}
          group={unscheduled.group}
          query={unscheduled.query}
          listQuery={listQuery}
        />
      ) : null}
    </aside>
  );
};
