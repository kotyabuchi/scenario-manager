import { CaretRight } from '@phosphor-icons/react/ssr';
import Link from 'next/link';
import { isNil } from 'ramda';

import * as styles from './styles';

import { Badge, type BadgeVariant } from '@/components/elements/badge';
import { Card } from '@/components/elements/card/card';
import { SessionPhases } from '@/db/enum';
import { formatSessionDateLong } from '@/lib/sessionSchedule';
import { underlineLabel } from '@/styles/interaction';

import type { SessionWithKeeper } from '../interface';

type SessionRowProps = {
  session: SessionWithKeeper;
  isUpcoming: boolean;
};

const phaseBadgeVariant: Record<
  SessionWithKeeper['sessionPhase'],
  BadgeVariant
> = {
  RECRUITING: 'recruiting',
  PREPARATION: 'success',
  IN_PROGRESS: 'success',
  COMPLETED: 'neutral',
  CANCELLED: 'error',
};

/** 日程・GM・フェーズを添えたセッション詳細へのリンクを表示する。 */
export const SessionRow = ({ session, isUpcoming }: SessionRowProps) => {
  const { gameSessionId, sessionName, sessionPhase, keeper, schedule } =
    session;
  const date = schedule?.date;
  const startTime = schedule?.startTime;
  const scheduleMeta = isUpcoming
    ? startTime && `${startTime}〜`
    : `${session.participantCount}人参加`;
  const meta = [isNil(keeper) ? null : `GM: ${keeper.nickname}`, scheduleMeta]
    .filter(Boolean)
    .join(' ・ ');

  return (
    <Card
      asChild
      className={`group ${styles.relatedCard} ${styles.sessionRow}`}
      interactive
      padding="sm"
      radius="md"
    >
      <Link href={`/sessions/${gameSessionId}`}>
        {isNil(date) ? (
          <span className={styles.sessionRow_date({ isUpcoming: false })}>
            <span className={styles.srOnly}>日程</span>未定
          </span>
        ) : (
          <time
            dateTime={date}
            className={styles.sessionRow_date({ isUpcoming })}
          >
            <span className={styles.srOnly}>
              {isUpcoming ? '開催予定' : '日程'} {formatSessionDateLong(date)}
            </span>
            <strong aria-hidden="true" className={styles.sessionRow_day}>
              {Number(date.slice(8, 10))}
            </strong>
            <span aria-hidden="true">{Number(date.slice(5, 7))}月</span>
          </time>
        )}
        <span className={styles.sessionRow_info}>
          <span className={`${styles.sessionRow_name} ${underlineLabel}`}>
            {sessionName}
          </span>
          {meta ? <span className={styles.sessionRow_meta}>{meta}</span> : null}
        </span>
        <Badge variant={phaseBadgeVariant[sessionPhase]}>
          {SessionPhases[sessionPhase].label}
        </Badge>
        <CaretRight aria-hidden="true" className={styles.sessionRow_caret} />
      </Link>
    </Card>
  );
};
