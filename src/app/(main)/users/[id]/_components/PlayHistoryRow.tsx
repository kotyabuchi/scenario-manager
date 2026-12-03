import Link from 'next/link';
import { isNil } from 'ramda';

import { PlayHistoryRowContent } from './PlayHistoryRowContent';
import * as styles from './styles';

import { SessionPhaseBadge } from '@/components/blocks/SessionPhaseBadge';
import { Avatar } from '@/components/elements/avatar';
import { Badge } from '@/components/elements/badge';
import { SessionPhases } from '@/db/enum';
import { formatMinutesToHours } from '@/lib/formatters';
import { toSessionSchedule } from '@/lib/sessionSchedule';

import type { PlayRecord } from '../interface';

type PlayHistoryRowProps = { record: PlayRecord };

/** 日付と参加時の情報を、セッション詳細へのリンクとして表示する。 */
export const PlayHistoryRow = ({ record }: PlayHistoryRowProps) => {
  const {
    startsAt,
    scenario,
    sessionName,
    participants,
    durationMinutes,
    role,
    sessionPhase,
  } = record;
  const [schedule] = toSessionSchedule([], startsAt);
  const duration =
    sessionPhase === SessionPhases.CANCELLED.value || isNil(durationMinutes)
      ? '—'
      : formatMinutesToHours(durationMinutes);

  return (
    <li>
      <Link
        href={`/sessions/${record.gameSessionId}`}
        prefetch={false}
        className={styles.historyRow_link}
      >
        <PlayHistoryRowContent
          date={schedule?.date}
          title={
            <>
              {scenario?.systemName ? (
                <span className={styles.historyRow_system}>
                  {scenario.systemName}
                </span>
              ) : null}
              <strong>
                {sessionName || scenario?.name || '無題のセッション'}
              </strong>
            </>
          }
          metadata={
            <>
              <span
                role="img"
                aria-label={`参加者 ${participants.length}人`}
                className={styles.historyRow_participants}
              >
                {participants.map(({ userId, nickname, image }) => (
                  <Avatar
                    key={userId}
                    src={image ?? ''}
                    initial={Array.from(nickname?.trim() ?? '')[0] ?? ''}
                    size="sm"
                    tone="neutral"
                    className={styles.historyRow_avatar}
                    aria-hidden="true"
                  />
                ))}
              </span>
              <span className={styles.historyRow_duration}>{duration}</span>
              <Badge variant="subtle" size="xs">
                {role}
              </Badge>
              <SessionPhaseBadge phase={sessionPhase} />
            </>
          }
        />
      </Link>
    </li>
  );
};
