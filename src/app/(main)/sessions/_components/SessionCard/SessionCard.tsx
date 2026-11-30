'use client';

import {
  Calendar,
  CaretRight,
  Check,
  FilmSlate,
} from '@phosphor-icons/react/ssr';
import Link from 'next/link';

import * as styles from './styles';

import { SessionSchedule } from '@/components/blocks/SessionSchedule';
import { Badge, type BadgeVariant } from '@/components/elements/badge';
import { Card } from '@/components/elements/card/card';
import { SessionPhases } from '@/db/enum';
import { toSessionSchedule } from '@/lib/sessionSchedule';

import type { Route } from 'next';
import type { MySessionWithRole } from '../../interface';

type SessionCardProps = {
  session: MySessionWithRole;
  showMeta?: boolean;
  href?: Route<string> | undefined;
  isSelected?: boolean;
};

// --- ヘルパー関数 ---

const phaseBadgeVariant = {
  RECRUITING: 'recruiting',
  PREPARATION: 'warning',
  IN_PROGRESS: 'success',
  COMPLETED: 'neutral',
  CANCELLED: 'error',
} satisfies Record<MySessionWithRole['sessionPhase'], BadgeVariant>;

const getPhaseLabel = (phase: string): string => {
  const phaseObj = Object.values(SessionPhases).find((p) => p.value === phase);
  return phaseObj?.label ?? phase;
};

const getRoleLabel = (role: string): string => {
  switch (role) {
    case 'KEEPER':
      return 'GM';
    case 'PLAYER':
      return 'PL';
    case 'SPECTATOR':
      return '観戦';
    default:
      return role;
  }
};

// --- コンポーネント ---

export const SessionCard = ({
  session,
  showMeta = false,
  href,
  isSelected = false,
}: SessionCardProps) => {
  const systemName = session.scenario?.system?.name ?? '';
  const displayTitle = session.sessionName || session.scenario?.name || '';
  const schedule = toSessionSchedule(
    session.scheduleTimeBlocks,
    session.scheduleDate,
  );
  const actionLabel =
    schedule.length > 0
      ? '卓を開く'
      : session.sessionPhase === 'RECRUITING' &&
          (session.isHost || session.myRole === 'KEEPER')
        ? '募集を管理'
        : '日程を確認';
  return (
    <Card asChild interactive padding="none">
      <Link
        href={href ?? `/sessions/${session.gameSessionId}`}
        className={styles.myCard}
        aria-current={isSelected ? 'page' : undefined}
      >
        <div className={styles.myCard_content}>
          <div>
            {systemName && (
              <span className={styles.myCard_system}>{systemName}</span>
            )}
            <h3 className={styles.myCard_title}>{displayTitle}</h3>
            <div className={styles.myCard_meta}>
              {session.isHost && (
                <Badge size="xs" variant="subtle">
                  主催
                </Badge>
              )}
              {session.myRole && (
                <Badge size="xs" variant="subtle">
                  {getRoleLabel(session.myRole)}
                </Badge>
              )}
              <span>参加者 {session.participants.length}人</span>
              {showMeta && session.isReviewed && (
                <span className={styles.myCard_extra}>
                  <Check size={12} aria-hidden="true" />
                  レビュー済み
                </span>
              )}
              {showMeta && session.hasVideo && (
                <span className={styles.myCard_extra}>
                  <FilmSlate size={12} aria-hidden="true" />
                  動画あり
                </span>
              )}
            </div>
          </div>
          <div className={styles.myCard_schedule}>
            <Calendar size={16} aria-hidden="true" />
            <SessionSchedule rows={schedule} />
          </div>
          <hr className={styles.myCard_divider} />
          <div className={styles.myCard_footer}>
            <Badge variant={phaseBadgeVariant[session.sessionPhase]}>
              {getPhaseLabel(session.sessionPhase)}
            </Badge>
            <span className={styles.myCard_action}>
              {actionLabel}
              <CaretRight size={14} aria-hidden="true" />
            </span>
          </div>
        </div>
      </Link>
    </Card>
  );
};
