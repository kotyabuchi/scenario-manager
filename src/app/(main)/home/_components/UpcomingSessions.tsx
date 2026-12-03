import { useId } from 'react';
import { Calendar, CaretRight, Clock, Plus } from '@phosphor-icons/react/ssr';
import Link from 'next/link';

import { SECTION_LOAD_ERROR } from '../messages';
import * as styles from '../styles';

import { BrowsePanelHeader } from '@/components/blocks/BrowsePanel';
import { ParticipantRoleBadge } from '@/components/blocks/ParticipantRoleBadge';
import { SessionPhaseBadge } from '@/components/blocks/SessionPhaseBadge';
import { Badge } from '@/components/elements/badge';
import { Card } from '@/components/elements/card/card';
import { DateBlock } from '@/components/elements/DateBlock';
import { LinkButton } from '@/components/elements/link-button';
import { formatSessionTime } from '@/lib/sessionSchedule';

import type { UpcomingSessionsProps } from '../interface';

export const UpcomingSessions = ({ upcoming }: UpcomingSessionsProps) => {
  const headingId = useId();
  const nextSessionId = upcoming?.sessions.find(
    ({ schedule }) => schedule,
  )?.gameSessionId;
  return (
    <section aria-labelledby={headingId} className={styles.mainSection}>
      <BrowsePanelHeader
        id={headingId}
        title="予定されているセッション"
        titleAddon={
          upcoming &&
          (!upcoming.hasMore || upcoming.totalCount > 0) && (
            <Badge size="sm" variant="muted">
              {upcoming.totalCount}件{upcoming.hasMore ? '以上' : ''}
            </Badge>
          )
        }
        actions={
          <div className={styles.sessions_actions}>
            <LinkButton
              href="/sessions"
              variant="ghost"
              status="secondary"
              size="sm"
            >
              すべて見る
              <CaretRight size={16} aria-hidden="true" />
            </LinkButton>
            <LinkButton href="/sessions/new" size="md">
              <Plus size={16} aria-hidden="true" />
              セッションを作成
            </LinkButton>
          </div>
        }
      />

      {!upcoming ? (
        <p className={styles.emptyStateText}>{SECTION_LOAD_ERROR}</p>
      ) : upcoming.sessions.length === 0 ? (
        <div className={styles.emptyState}>
          <Calendar className={styles.emptyStateIcon} aria-hidden="true" />
          <p className={styles.emptyStateText}>
            {upcoming.hasMore
              ? '取得した範囲に参加予定のセッションはありません'
              : '参加予定のセッションはまだありません'}
            <br />
            公開卓を探してみませんか？
          </p>
          <LinkButton
            href="/recruitments"
            variant="ghost"
            status="secondary"
            size="sm"
          >
            公開卓を探す
            <CaretRight size={16} aria-hidden="true" />
          </LinkButton>
        </div>
      ) : (
        <ul className={styles.sessions_grid}>
          {upcoming.sessions.map((session) => {
            const {
              gameSessionId,
              sessionName,
              systemName,
              role,
              isHost,
              schedule,
              sessionPhase,
            } = session;
            const isNext = gameSessionId === nextSessionId;
            return (
              <Card
                key={gameSessionId}
                asChild
                padding="sm"
                className={styles.sessions_card}
              >
                <li>
                  <DateBlock
                    date={schedule?.date}
                    isHighlighted={isNext}
                    accessiblePrefix={isNext ? '次の開催' : undefined}
                    className={styles.sessions_datePlacement}
                  />
                  <div className={styles.sessions_details}>
                    {systemName ? (
                      <span className={styles.sessions_systemLabel}>
                        {systemName}
                      </span>
                    ) : null}
                    <h3 className={styles.sessions_name}>
                      <Link
                        href={`/sessions/${gameSessionId}`}
                        className={styles.sessions_link}
                      >
                        {sessionName}
                      </Link>
                    </h3>
                    <div className={styles.sessions_meta}>
                      {isHost ? (
                        <ParticipantRoleBadge participant="host" />
                      ) : null}
                      {role ? (
                        <ParticipantRoleBadge participant={role} />
                      ) : null}
                      <span className={styles.sessions_time}>
                        <Clock size={15} aria-hidden="true" />
                        {schedule?.endTime
                          ? formatSessionTime(schedule)
                          : (schedule?.startTime ?? '未定')}
                      </span>
                    </div>
                  </div>
                  <SessionPhaseBadge
                    phase={sessionPhase}
                    className={styles.sessions_status}
                  />
                </li>
              </Card>
            );
          })}
        </ul>
      )}
    </section>
  );
};
