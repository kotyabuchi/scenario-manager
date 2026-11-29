import Link from 'next/link';
import { isNil } from 'ramda';

import {
  formatDateBlock,
  formatSeatLabel,
} from '../RecruitmentCard/recruitmentCardLabels';
import * as styles from './styles';

import type { Route } from 'next';
import type { Ref } from 'react';
import type { PublicSession } from '../../../sessions/interface';

type RecruitmentCompactRowProps = {
  session: PublicSession;
  listQuery: string;
  isSelected: boolean;
  ref?: Ref<HTMLAnchorElement>;
};

export const RecruitmentCompactRow = ({
  session,
  listQuery,
  isSelected,
  ref,
}: RecruitmentCompactRowProps) => {
  const date = formatDateBlock(
    session.scheduleTimeBlocks,
    session.scheduleDate,
  );
  const seats = formatSeatLabel(session.remainingSeatCount, session.maxPlayer);

  return (
    <Link
      ref={ref}
      href={`/recruitments/${session.gameSessionId}${listQuery}` as Route}
      prefetch={false}
      aria-current={isSelected ? 'page' : undefined}
      className={styles.compactRow_link}
    >
      {isNil(date) ? (
        <span className={styles.compactRow_date({ isPending: true })}>
          日程未定
        </span>
      ) : (
        <time dateTime={date.dateTime} className={styles.compactRow_date()}>
          <span className={styles.srOnly}>{`${date.month}${date.day}日`}</span>
          <span aria-hidden="true">{date.month}</span>
          <strong className={styles.compactRow_day} aria-hidden="true">
            {date.day}
          </strong>
        </time>
      )}
      <span className={styles.compactRow_content}>
        <span className={styles.compactRow_system}>{session.systemName}</span>
        <span className={styles.compactRow_title}>
          {session.sessionName || session.scenarioName}
        </span>
        <span>{seats.status}</span>
      </span>
    </Link>
  );
};
