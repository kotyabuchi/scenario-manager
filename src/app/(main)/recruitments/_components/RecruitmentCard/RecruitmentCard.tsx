import { Clock, Heart } from '@phosphor-icons/react/ssr';
import Link from 'next/link';
import { isNil } from 'ramda';

import { formatDateBlock, formatSeatLabel } from './recruitmentCardLabels';
import * as styles from './styles';

import { Avatar } from '@/components/elements/avatar';
import { Badge } from '@/components/elements/badge';
import { Card } from '@/components/elements/card/card';
import { SessionPhases } from '@/db/enum';
import { formatPlaytime } from '@/lib/formatters';

import type { Route } from 'next';
import type { PublicSession } from '../../../sessions/interface';

type RecruitmentCardProps<T extends string = string> = {
  session: PublicSession;
  href: Route<T>;
};

/** 開催日と参加条件を一覧で確認できる募集カード。 */
export const RecruitmentCard = <T extends string>({
  session,
  href,
}: RecruitmentCardProps<T>) => {
  const date = formatDateBlock(
    session.scheduleTimeBlocks,
    session.scheduleDate,
  );
  const duration =
    isNil(session.minPlaytime) && isNil(session.maxPlaytime)
      ? null
      : formatPlaytime(session.minPlaytime, session.maxPlaytime);
  const seats = formatSeatLabel(session.remainingSeatCount, session.maxPlayer);
  const phase = Object.values(SessionPhases).find(
    ({ value }) => value === session.sessionPhase,
  );
  const keeperName = session.keeperName?.trim();

  return (
    <Card asChild interactive overflow="visible" padding="none">
      <article className={styles.card_container}>
        {isNil(date) ? (
          <div className={styles.card_date(true)}>
            <strong>未定</strong>
            <span className={styles.card_dateCaption}>日程調整</span>
          </div>
        ) : (
          <time dateTime={date.dateTime} className={styles.card_date(false)}>
            <span className={styles.card_dateAccessible}>
              {`${date.month}${date.day}日（${date.weekday}）`}
            </span>
            <span className={styles.card_dateCaption} aria-hidden="true">
              {date.month}
            </span>
            <strong className={styles.card_dateDay} aria-hidden="true">
              {date.day}
            </strong>
            <span className={styles.card_dateCaption} aria-hidden="true">
              {date.weekday}
            </span>
          </time>
        )}
        <div className={styles.card_body}>
          <div className={styles.card_badges}>
            <span className={styles.card_system}>{session.systemName}</span>
            {session.isBeginnerFriendly ? (
              <span className={styles.card_beginner}>
                <Heart size={14} aria-hidden="true" />
                初心者歓迎
              </span>
            ) : null}
            <Badge
              className={styles.card_phase}
              variant={
                phase === SessionPhases.RECRUITING ? 'recruiting' : 'neutral'
              }
            >
              {phase?.label ?? session.sessionPhase}
            </Badge>
          </div>
          <h2 className={styles.card_title}>
            <Link<T> href={href} prefetch={false} className={styles.card_link}>
              {session.sessionName || session.scenarioName}
            </Link>
          </h2>
          {session.sessionDescription ? (
            <p className={styles.card_description}>
              {session.sessionDescription}
            </p>
          ) : null}
          <div className={styles.card_metadata}>
            {keeperName ? (
              <div className={styles.card_keeper}>
                <Avatar
                  size="xs"
                  fallback={
                    <span
                      aria-hidden="true"
                      className={styles.card_keeperInitial}
                    >
                      {Array.from(keeperName)[0]}
                    </span>
                  }
                />
                <span>GM {keeperName}</span>
              </div>
            ) : (
              <span>GM 未定</span>
            )}
            {duration ? (
              <span className={styles.card_duration}>
                <Clock size={15} aria-hidden="true" />
                {duration}
              </span>
            ) : null}
            <span className={styles.card_seats}>
              <strong className={styles.card_seatStatus}>{seats.status}</strong>
              {seats.capacity ? <span>{seats.capacity}</span> : null}
            </span>
          </div>
        </div>
      </article>
    </Card>
  );
};

export type { RecruitmentCardProps };
