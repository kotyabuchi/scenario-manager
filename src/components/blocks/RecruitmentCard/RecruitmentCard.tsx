import { Clock, Heart } from '@phosphor-icons/react/ssr';
import Link from 'next/link';
import { isNil } from 'ramda';

import { formatSeatLabel, getRecruitmentDate } from './recruitmentCardLabels';
import * as styles from './styles';

import { ParticipantRoleBadge } from '@/components/blocks/ParticipantRoleBadge';
import { SessionPhaseBadge } from '@/components/blocks/SessionPhaseBadge';
import { Avatar } from '@/components/elements/avatar';
import { Card } from '@/components/elements/card/card';
import { DateBlock } from '@/components/elements/DateBlock';
import { ParticipantTypes } from '@/db/enum';
import { formatPlaytime } from '@/lib/formatters';

import type { Route } from 'next';
import type { PublicSession } from '@/app/(main)/sessions/interface';

type RecruitmentCardProps<T extends string = string> = {
  session: PublicSession;
  href: Route<T>;
  headingLevel?: 2 | 3;
};

/** 開催日と参加条件を一覧で確認できる募集カード。 */
export const RecruitmentCard = <T extends string>({
  session,
  href,
  headingLevel = 2,
}: RecruitmentCardProps<T>) => {
  const Heading = headingLevel === 3 ? 'h3' : 'h2';
  const date = getRecruitmentDate(
    session.scheduleTimeBlocks,
    session.scheduleDate,
  );
  const duration =
    isNil(session.minPlaytime) && isNil(session.maxPlaytime)
      ? null
      : formatPlaytime(session.minPlaytime, session.maxPlaytime);
  const seats = formatSeatLabel(session.remainingSeatCount, session.maxPlayer);
  const keeperName = session.keeperName?.trim();

  return (
    <Card asChild interactive overflow="visible" padding="none">
      <article className={styles.card_container}>
        <DateBlock date={date} />
        <div className={styles.card_body}>
          <div className={styles.card_badges}>
            <span className={styles.card_system}>{session.systemName}</span>
            {session.isBeginnerFriendly ? (
              <span className={styles.card_beginner}>
                <Heart size={14} aria-hidden="true" />
                初心者歓迎
              </span>
            ) : null}
            <SessionPhaseBadge
              className={styles.card_phase}
              phase={session.sessionPhase}
            />
          </div>
          <Heading className={styles.card_title}>
            <Link<T> href={href} prefetch={false} className={styles.card_link}>
              {session.sessionName || session.scenarioName}
            </Link>
          </Heading>
          {session.sessionDescription ? (
            <p className={styles.card_description}>
              {session.sessionDescription}
            </p>
          ) : null}
          <div className={styles.card_metadata}>
            {keeperName ? (
              <div className={styles.card_keeper}>
                <Avatar
                  size="md"
                  shape="square"
                  initial={Array.from(keeperName)[0] ?? ''}
                />
                <ParticipantRoleBadge
                  participant={ParticipantTypes.KEEPER.value}
                />
                <span>{keeperName}</span>
              </div>
            ) : (
              <span>{ParticipantTypes.KEEPER.shortLabel} 未定</span>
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
