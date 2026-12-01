import {
  CaretRight,
  Check,
  Clock,
  FilmSlate,
  Users,
} from '@phosphor-icons/react/ssr';
import Link from 'next/link';
import { isNil } from 'ramda';

import * as styles from './styles';

import { SessionSchedule } from '@/components/blocks/SessionSchedule';
import { Badge, type BadgeVariant } from '@/components/elements/badge';
import { Card } from '@/components/elements/card/card';
import { SessionPhases } from '@/db/enum';
import { formatPlaytime } from '@/lib/formatters';
import {
  formatSessionDateLong,
  formatSessionTime,
  toSessionSchedule,
} from '@/lib/sessionSchedule';
import { underlineLabel } from '@/styles/interaction';

import type { Route } from 'next';
import type {
  MySessionWithRole,
  NextUpcomingSession,
  UpcomingSession,
} from '../../interface';

type SessionCardProps = {
  session: MySessionWithRole & Partial<Pick<UpcomingSession, 'actionLabel'>>;
  showMeta?: boolean;
  href?: Route<string> | undefined;
  isSelected?: boolean;
  nextStartsAt?: NextUpcomingSession['startsAt'] | undefined;
};

const phaseBadgeVariant = {
  RECRUITING: 'recruiting',
  PREPARATION: 'warning',
  IN_PROGRESS: 'success',
  COMPLETED: 'neutral',
  CANCELLED: 'error',
} satisfies Record<MySessionWithRole['sessionPhase'], BadgeVariant>;

const roleLabels = {
  KEEPER: 'GM',
  PLAYER: 'PL',
  SPECTATOR: '観戦',
} satisfies Record<NonNullable<MySessionWithRole['myRole']>, string>;

const weekdayFormatter = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'UTC',
  weekday: 'short',
});

/** 開催日程と参加状況を表示するセッション一覧のカード。 */
export const SessionCard = ({
  session,
  showMeta = false,
  href,
  isSelected = false,
  nextStartsAt,
}: SessionCardProps) => {
  const systemName = session.scenario?.system?.name;
  const displayTitle = session.sessionName || session.scenario?.name || '';
  const phase = Object.values(SessionPhases).find(
    ({ value }) => value === session.sessionPhase,
  );
  const schedule = toSessionSchedule(
    session.scheduleTimeBlocks,
    session.scheduleDate,
  );
  const [nextSchedule] = toSessionSchedule([], nextStartsAt ?? null);
  const primarySchedule = isNil(nextSchedule)
    ? schedule[0]
    : (schedule.find(
        ({ date, startTime }) =>
          date === nextSchedule.date && startTime === nextSchedule.startTime,
      ) ?? nextSchedule);
  const otherSchedules = schedule.filter(
    (row) =>
      row !== primarySchedule &&
      (row.date !== primarySchedule?.date || !isNil(row.startTime)),
  );
  const minPlaytime = session.scenario?.minPlaytime;
  const maxPlaytime = session.scenario?.maxPlaytime;
  const duration =
    isNil(minPlaytime) && isNil(maxPlaytime)
      ? null
      : `約${formatPlaytime(minPlaytime ?? maxPlaytime, maxPlaytime ?? minPlaytime)}`;
  const time = isNil(primarySchedule)
    ? duration
    : formatSessionTime(primarySchedule);
  const participantCount =
    session.maxParticipantCount === 0
      ? `${session.confirmedCount}人`
      : `${session.confirmedCount} / ${session.maxParticipantCount}人`;
  const date = isNil(primarySchedule)
    ? null
    : new Date(`${primarySchedule.date}T00:00:00Z`);
  const isNext = !isNil(nextSchedule);
  const actionLabel = showMeta ? undefined : session.actionLabel;

  return (
    <Card asChild interactive overflow="visible" padding="none">
      <article className={styles.card_container}>
        <div className={styles.card_layout}>
          {isNil(date) || isNil(primarySchedule) ? (
            <div className={styles.card_date({ state: 'pending' })}>
              <strong>
                <span className={styles.card_screenReaderOnly}>日程</span>
                未定
              </strong>
            </div>
          ) : (
            <div
              className={styles.card_date({
                state: isNext ? 'next' : 'confirmed',
              })}
            >
              {/* 次の開催は色だけで示さず、読み上げでも伝える */}
              {isNext ? (
                <span className={styles.card_screenReaderOnly}>次の開催</span>
              ) : null}
              <time
                dateTime={primarySchedule.date}
                className={styles.card_dateParts}
              >
                <span className={styles.card_screenReaderOnly}>
                  {formatSessionDateLong(primarySchedule.date)}
                </span>
                <span aria-hidden="true">{date.getUTCMonth() + 1}月</span>
                <strong aria-hidden="true" className={styles.card_dateDay}>
                  {date.getUTCDate()}
                </strong>
                <span aria-hidden="true">{weekdayFormatter.format(date)}</span>
              </time>
            </div>
          )}
          <div className={styles.card_body}>
            {systemName ? (
              <span className={styles.card_system}>{systemName}</span>
            ) : null}
            <h3 className={styles.card_title}>
              <Link
                href={href ?? (`/sessions/${session.gameSessionId}` as Route)}
                className={styles.card_link}
                aria-current={isSelected ? 'page' : undefined}
              >
                <span className={underlineLabel}>{displayTitle}</span>
              </Link>
            </h3>
            <div className={styles.card_meta}>
              {session.isHost ? (
                <Badge size="xs" variant="subtle">
                  主催
                </Badge>
              ) : null}
              {isNil(session.myRole) ? null : (
                <Badge size="xs" variant="subtle">
                  {roleLabels[session.myRole]}
                </Badge>
              )}
              <span className={styles.card_metaItem}>
                <Users size={15} aria-hidden="true" />
                <span>
                  <span className={styles.card_screenReaderOnly}>参加者 </span>
                  {participantCount}
                </span>
              </span>
              {time ? (
                <span className={styles.card_metaItem}>
                  <Clock size={15} aria-hidden="true" />
                  <span>{time}</span>
                </span>
              ) : null}
            </div>
            {otherSchedules.length > 0 ? (
              <div className={styles.card_otherSchedules}>
                <SessionSchedule rows={otherSchedules} />
              </div>
            ) : null}
            {showMeta && (session.isReviewed || session.hasVideo) ? (
              <div className={styles.card_meta}>
                {session.isReviewed ? (
                  <span className={styles.card_metaItem}>
                    <Check size={14} aria-hidden="true" />
                    レビュー済み
                  </span>
                ) : null}
                {session.hasVideo ? (
                  <span className={styles.card_metaItem}>
                    <FilmSlate size={14} aria-hidden="true" />
                    動画あり
                  </span>
                ) : null}
              </div>
            ) : null}
          </div>
          <div className={styles.card_aside}>
            <Badge variant={phaseBadgeVariant[session.sessionPhase]}>
              {phase?.label ?? session.sessionPhase}
            </Badge>
            {actionLabel ? (
              <span className={styles.card_action}>
                {actionLabel}
                <CaretRight size={14} aria-hidden="true" />
              </span>
            ) : null}
          </div>
        </div>
      </article>
    </Card>
  );
};
