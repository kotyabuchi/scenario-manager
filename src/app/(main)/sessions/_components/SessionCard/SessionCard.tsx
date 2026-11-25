'use client';

import {
  Calendar,
  CaretRight,
  Check,
  FilmSlate,
} from '@phosphor-icons/react/ssr';
import Link from 'next/link';
import { isNil } from 'ramda';

import { getSeatWarning } from './seatWarning';
import * as styles from './styles';

import { SessionSchedule } from '@/components/blocks/SessionSchedule';
import { SessionPhases } from '@/db/enum';
import { toSessionSchedule } from '@/lib/sessionSchedule';

import type { Route } from 'next';
import type { MySessionWithRole, PublicSession } from '../../interface';

type PublicSessionCardProps = {
  session: PublicSession;
  variant: 'public';
  href?: Route<string> | undefined;
  isSelected?: boolean;
};

type MySessionCardProps = {
  session: MySessionWithRole;
  variant: 'my';
  showMeta?: boolean;
  href?: Route<string> | undefined;
  isSelected?: boolean;
};

type SessionCardProps = PublicSessionCardProps | MySessionCardProps;

// --- ヘルパー関数 ---

const formatPlaytime = (min: number | null, max: number | null): string => {
  if (isNil(min) && isNil(max)) return '';
  if (isNil(min)) return `〜${Math.floor((max ?? 0) / 60)}時間`;
  if (isNil(max)) return `${Math.floor(min / 60)}時間〜`;
  const minHours = Math.floor(min / 60);
  const maxHours = Math.floor(max / 60);
  if (minHours === maxHours) return `約${minHours}時間`;
  return `約${minHours}-${maxHours}時間`;
};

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

export const SessionCard = (props: SessionCardProps) => {
  if (props.variant === 'public') {
    return (
      <PublicSessionCard
        session={props.session}
        href={props.href}
        isSelected={props.isSelected ?? false}
      />
    );
  }
  return (
    <MySessionCard
      session={props.session}
      showMeta={props.showMeta ?? false}
      href={props.href}
      isSelected={props.isSelected ?? false}
    />
  );
};

const PublicSessionCard = ({
  session,
  href,
  isSelected,
}: {
  session: PublicSession;
  href?: Route<string> | undefined;
  isSelected: boolean;
}) => {
  const seatWarning = getSeatWarning({
    participantCount: session.participantCount,
    maxPlayer: session.maxPlayer,
  });
  const duration = formatPlaytime(session.minPlaytime, session.maxPlaytime);
  const seats =
    session.maxPlayer === null || session.maxPlayer <= 0
      ? `${session.participantCount}人参加`
      : session.remainingSeatCount === null
        ? `参加者 ${session.participantCount}/${session.maxPlayer}人`
        : session.remainingSeatCount > 0
          ? `あと${session.remainingSeatCount}人`
          : '満席';
  return (
    <Link
      href={href ?? `/recruitments/${session.gameSessionId}`}
      className={`${styles.publicCard} ${isSelected ? styles.publicCard_selected : ''}`}
      aria-current={isSelected ? 'page' : undefined}
    >
      <div className={styles.myCard_content}>
        <div>
          <span className={styles.myCard_system}>{session.systemName}</span>
          <h3 className={styles.myCard_title}>
            {session.sessionName || session.scenarioName}
          </h3>
          <div className={styles.myCard_meta}>
            {session.keeperName && <span>GM：{session.keeperName}</span>}
            {duration && <span className={styles.myCard_role}>{duration}</span>}
            <span className={styles.myCard_role}>
              {getPhaseLabel(session.sessionPhase)}
            </span>
            {seatWarning && (
              <span className={styles.publicCard_seatWarning}>
                {seatWarning.label}
              </span>
            )}
          </div>
        </div>
        <div className={styles.myCard_schedule}>
          <Calendar size={16} aria-hidden="true" />
          <SessionSchedule
            rows={toSessionSchedule(
              session.scheduleTimeBlocks ?? [],
              session.scheduleDate,
            )}
          />
        </div>
        <hr className={styles.myCard_divider} />
        <div className={styles.myCard_footer}>
          <span className={styles.publicCard_seats}>
            {session.sessionPhase === 'RECRUITING'
              ? seats
              : getPhaseLabel(session.sessionPhase)}
          </span>
          <span className={styles.myCard_action}>
            募集内容
            <CaretRight size={14} aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
};

const MySessionCard = ({
  session,
  showMeta = false,
  href,
  isSelected,
}: {
  session: MySessionWithRole;
  showMeta?: boolean;
  href?: Route<string> | undefined;
  isSelected: boolean;
}) => {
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
    <Link
      href={href ?? `/sessions/${session.gameSessionId}`}
      className={`${styles.publicCard} ${isSelected ? styles.publicCard_selected : ''}`}
      aria-current={isSelected ? 'page' : undefined}
    >
      <div className={styles.myCard_content}>
        <div>
          {systemName && (
            <span className={styles.myCard_system}>{systemName}</span>
          )}
          <h3 className={styles.myCard_title}>{displayTitle}</h3>
          <div className={styles.myCard_meta}>
            {session.isHost && <span className={styles.myCard_role}>主催</span>}
            {session.myRole && (
              <span className={styles.myCard_role}>
                {getRoleLabel(session.myRole)}
              </span>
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
          <span
            className={styles.myCard_phase({ phase: session.sessionPhase })}
          >
            {getPhaseLabel(session.sessionPhase)}
          </span>
          <span className={styles.myCard_action}>
            {actionLabel}
            <CaretRight size={14} aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
};
