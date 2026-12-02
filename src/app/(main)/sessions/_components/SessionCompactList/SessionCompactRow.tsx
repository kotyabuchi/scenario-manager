import { Fragment, useId } from 'react';
import Link from 'next/link';
import { isNil } from 'ramda';

import {
  getSessionCardRoles,
  getSessionCardTitle,
} from '../../sessionCardLabels';
import * as styles from './styles';

import { getParticipantRoleLabel } from '@/components/blocks/ParticipantRoleBadge/labels';
import { DateBlock } from '@/components/elements/DateBlock';
import { SessionPhases } from '@/db/enum';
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
  const dateId = useId();
  const detailsId = useId();
  const [schedule] = toSessionSchedule(
    session.scheduleTimeBlocks,
    session.scheduleDate,
  );
  const status = isNil(schedule)
    ? (compactActionLabels[session.actionLabel] ??
      SessionPhases[session.sessionPhase].label)
    : schedule.startTime
      ? `${schedule.startTime}〜`
      : '';
  const roles = getSessionCardRoles(session);
  const hasDetails = Boolean(status) || roles.length > 0;

  return (
    <Link
      ref={ref}
      href={`/sessions/${session.gameSessionId}${listQuery}` as Route}
      prefetch={false}
      aria-labelledby={titleId}
      aria-describedby={hasDetails ? `${dateId} ${detailsId}` : dateId}
      aria-current={isSelected ? 'page' : undefined}
      className={styles.compactRow_link}
    >
      <DateBlock
        id={dateId}
        date={schedule?.date}
        size="small"
        isHighlighted={isSelected}
      />
      <span className={styles.compactRow_content}>
        <span id={titleId} className={styles.compactRow_title}>
          {getSessionCardTitle(session)}
        </span>
        {hasDetails ? (
          <span id={detailsId} className={styles.compactRow_details}>
            {status}
            {roles.map((role, index) => (
              <Fragment key={role}>
                {status || index > 0 ? ' ・ ' : null}
                <span>{getParticipantRoleLabel(role)}</span>
              </Fragment>
            ))}
          </span>
        ) : null}
      </span>
    </Link>
  );
};
