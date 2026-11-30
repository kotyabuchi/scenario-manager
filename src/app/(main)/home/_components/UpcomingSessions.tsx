import { useId } from 'react';
import { Calendar, CaretRight, Clock, Plus } from '@phosphor-icons/react/ssr';
import Link from 'next/link';

import { getHomeSessionDateParts } from '../date';
import { SECTION_LOAD_ERROR } from '../messages';
import * as styles from '../styles';

import { BrowsePanelHeader } from '@/components/blocks/BrowsePanel';
import { Badge, type BadgeVariant } from '@/components/elements/badge';
import { Card } from '@/components/elements/card/card';
import { LinkButton } from '@/components/elements/link-button';
import { SessionPhases } from '@/db/enum';
import { formatSessionTime } from '@/lib/sessionSchedule';

import type {
  UpcomingSession,
  UpcomingSessionRole,
  UpcomingSessionsProps,
} from '../interface';

const roleLabels: Record<UpcomingSessionRole, string> = {
  KEEPER: '主催・GM',
  PLAYER: 'プレイヤー',
  SPECTATOR: '見学',
};

const phaseVariants: Partial<
  Record<UpcomingSession['sessionPhase'], BadgeVariant>
> = {
  RECRUITING: 'recruiting',
  PREPARATION: 'warning',
  IN_PROGRESS: 'success',
};

export const UpcomingSessions = ({ upcoming }: UpcomingSessionsProps) => {
  const headingId = useId();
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
            <LinkButton href="/sessions/new" size="sm">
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
          {upcoming.sessions.map((session, index) => {
            const {
              gameSessionId,
              sessionName,
              systemName,
              role,
              schedule,
              sessionPhase,
            } = session;
            const date = schedule
              ? getHomeSessionDateParts(schedule.date)
              : null;
            return (
              <Card
                key={gameSessionId}
                asChild
                padding="sm"
                className={styles.sessions_card}
              >
                <li>
                  <div
                    className={styles.sessions_dateBox({
                      highlighted: index === 0,
                    })}
                  >
                    {date && schedule ? (
                      <time
                        dateTime={schedule.date}
                        className={styles.sessions_date}
                      >
                        <span>{date.month}月</span>
                        <strong className={styles.sessions_day}>
                          {date.day}
                          <span className={styles.srOnly}>日</span>
                        </strong>
                        <span>{date.weekday}</span>
                      </time>
                    ) : (
                      <span>日程未定</span>
                    )}
                  </div>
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
                      {role ? (
                        <Badge size="xs" variant="subtle">
                          {roleLabels[role]}
                        </Badge>
                      ) : null}
                      <span className={styles.sessions_time}>
                        <Clock size={15} aria-hidden="true" />
                        {schedule?.endTime
                          ? formatSessionTime(schedule)
                          : (schedule?.startTime ?? '未定')}
                      </span>
                    </div>
                  </div>
                  <Badge
                    variant={phaseVariants[sessionPhase] ?? 'neutral'}
                    className={styles.sessions_status}
                  >
                    {SessionPhases[sessionPhase].label}
                  </Badge>
                </li>
              </Card>
            );
          })}
        </ul>
      )}
    </section>
  );
};
