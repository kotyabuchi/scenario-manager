import { useId } from 'react';
import Link from 'next/link';
import { isNil } from 'ramda';

import {
  getSessionCardPhaseLabel,
  getSessionCardRoles,
  getSessionCardTitle,
} from '../../sessionCardLabels';
import * as styles from './styles';

import { toSessionSchedule } from '@/lib/sessionSchedule';

import type { Route } from 'next';
import type { Ref } from 'react';
import type { UpcomingSession } from '../../interface';

type SessionCompactRowProps = {
  session: UpcomingSession;
  listQuery: string;
  isSelected?: boolean;
  ref?: Ref<HTMLAnchorElement>;
};

const compactActionLabels = {
  詳細を見る: null,
  申請を確認: '申請を確認',
  スケジュールを提出: 'スケジュール未提出',
  承認待ち: '申請中',
} satisfies Record<UpcomingSession['actionLabel'], string | null>;

export const SessionCompactRow = ({
  session,
  listQuery,
  isSelected = false,
  ref,
}: SessionCompactRowProps) => {
  const titleId = useId();
  const detailsId = useId();
  const [schedule] = toSessionSchedule(
    session.scheduleTimeBlocks,
    session.scheduleDate,
  );
  const date = isNil(schedule) ? null : new Date(`${schedule.date}T00:00:00Z`);
  const status = isNil(schedule)
    ? (compactActionLabels[session.actionLabel] ??
      getSessionCardPhaseLabel(session.sessionPhase))
    : schedule.startTime
      ? `${schedule.startTime}〜`
      : '';
  const roles = getSessionCardRoles(session).join('・');
  const details = [status, roles].filter(Boolean).join(' ・ ');

  return (
    <Link
      ref={ref}
      href={`/sessions/${session.gameSessionId}${listQuery}` as Route}
      prefetch={false}
      aria-labelledby={titleId}
      aria-describedby={details ? detailsId : undefined}
      aria-current={isSelected ? 'page' : undefined}
      className={styles.compactRow_link}
    >
      {isNil(date) || isNil(schedule) ? (
        <span
          aria-hidden="true"
          className={styles.compactRow_date({ state: 'pending' })}
        >
          未定
        </span>
      ) : (
        <time
          aria-hidden="true"
          dateTime={schedule.date}
          className={styles.compactRow_date({
            state: isSelected ? 'selected' : 'confirmed',
          })}
        >
          <strong className={styles.compactRow_day}>{date.getUTCDate()}</strong>
          <span>{date.getUTCMonth() + 1}月</span>
        </time>
      )}
      <span className={styles.compactRow_content}>
        <span id={titleId} className={styles.compactRow_title}>
          {getSessionCardTitle(session)}
        </span>
        {details ? (
          <span id={detailsId} className={styles.compactRow_details}>
            {details}
          </span>
        ) : null}
      </span>
    </Link>
  );
};
