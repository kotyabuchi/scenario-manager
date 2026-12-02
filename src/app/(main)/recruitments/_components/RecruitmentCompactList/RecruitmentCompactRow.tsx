import Link from 'next/link';

import {
  formatSeatLabel,
  getRecruitmentDate,
} from '../RecruitmentCard/recruitmentCardLabels';
import * as styles from './styles';

import { DateBlock } from '@/components/elements/DateBlock';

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
  const date = getRecruitmentDate(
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
      <DateBlock date={date} size="small" isHighlighted={isSelected} />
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
