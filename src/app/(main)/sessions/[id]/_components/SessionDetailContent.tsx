'use client';

import { useOptimistic } from 'react';
import { ArrowLeft } from '@phosphor-icons/react/ssr';
import Link from 'next/link';

import { useSessionDetailScrollRef } from '../../_components/SessionWorkspace/SessionWorkspaceContext';
import * as styles from '../styles';
import { BasicInfoSection } from './BasicInfoSection';
import { GMNotesSection } from './GMNotesSection';
import { ParticipantsSection } from './ParticipantsSection';
import { SessionActions } from './SessionActions';
import { SessionPhaseStepper } from './SessionPhaseStepper';
import { getAvailableSessionActions } from './sessionActionsModel';
import { TimelineSection } from './TimelineSection';
import { ToolsSection } from './ToolsSection';

import { SectionToc } from '@/components/blocks/SectionToc';
import { SessionPhases } from '@/db/enum';

import type { Route } from 'next';
import type { RefObject } from 'react';
import type { Database } from '@/db/types';
import type {
  ScenarioSystem,
  SessionDetailView,
  TimelineEvent,
  UserRole,
} from '../../interface';

type SessionDetailContentProps = {
  session: SessionDetailView;
  timeline: TimelineEvent[];
  userRole: UserRole;
  currentUserId: string | null;
  /** 現在のユーザーの参加ステータス */
  participantStatus?:
    | Database['public']['Enums']['participant_status']
    | undefined;
  hasAvailabilitySubmission?: boolean;
  /** システム一覧（シナリオ検索モーダル用） */
  systems?: ScenarioSystem[];
  scrollContainerRef?: RefObject<HTMLElement | null>;
  isStandalone?: boolean;
  backHref?: Route;
};

export const SessionDetailContent = ({
  session,
  timeline,
  userRole,
  currentUserId,
  participantStatus,
  hasAvailabilitySubmission = false,
  systems = [],
  scrollContainerRef,
  isStandalone = false,
  backHref,
}: SessionDetailContentProps) => {
  const workspaceScrollRef = useSessionDetailScrollRef();
  const [optimisticTitle, setOptimisticTitle] = useOptimistic(
    session.sessionName,
  );
  const prefix = `session-${session.gameSessionId}`;
  const sections = [
    { id: `${prefix}-basic`, label: '基本情報' },
    ...(session.sessionDescription
      ? [{ id: `${prefix}-description`, label: '募集内容' }]
      : []),
    { id: `${prefix}-participants`, label: '参加者' },
    { id: `${prefix}-tools`, label: '会場・ツール' },
    ...(userRole === 'manager'
      ? [{ id: `${prefix}-memo`, label: 'GMメモ' }]
      : []),
    { id: `${prefix}-timeline`, label: 'タイムライン' },
  ];
  const Heading = isStandalone ? 'h1' : 'h2';
  const confirmedCount = session.participants.filter(
    (participant) =>
      participant.participantStatus === 'CONFIRMED' &&
      participant.participantType !== 'SPECTATOR',
  ).length;
  const remainingSeatCount =
    session.maxParticipantCount > 0
      ? Math.max(0, session.maxParticipantCount - confirmedCount)
      : null;
  const phaseLabel =
    Object.values(SessionPhases).find(
      (phase) => phase.value === session.sessionPhase,
    )?.label ?? session.sessionPhase;
  const actionProps = {
    session,
    userRole,
    currentUserId,
    participantStatus,
    hasAvailabilitySubmission,
  };
  const showFooter =
    userRole !== 'manager' &&
    getAvailableSessionActions(
      session.sessionPhase,
      session.schedulePhase,
      userRole,
      participantStatus,
      session.gameSessionId,
      hasAvailabilitySubmission,
    ).length > 0;
  return (
    <div className={styles.pageContainer}>
      <div className={styles.detailContent({ standalone: isStandalone })}>
        <article className={styles.detailFrame}>
          {backHref && (
            <header className={styles.detailBar}>
              <span>
                {backHref.startsWith('/recruitments')
                  ? '募集詳細'
                  : 'セッション詳細'}
              </span>
              <Link href={backHref} className={styles.detailBackLink}>
                <ArrowLeft size={16} aria-hidden="true" />
                一覧に戻る
              </Link>
            </header>
          )}
          <div className={styles.detailBody}>
            <header className={styles.detailIntro}>
              {session.scenario?.system && (
                <p className={styles.detailSystem}>
                  {session.scenario.system.name}
                </p>
              )}
              <Heading className={styles.detailTitle}>
                {optimisticTitle}
              </Heading>
              <div className={styles.detailChips}>
                <span className={styles.detailPhase}>{phaseLabel}</span>
                {session.isBeginnerFriendly && (
                  <span className={styles.detailChip}>初心者歓迎</span>
                )}
              </div>
            </header>
            {userRole !== 'guest' && (
              <SessionPhaseStepper
                phase={session.sessionPhase}
                actions={
                  userRole === 'manager' ? (
                    <SessionActions {...actionProps} />
                  ) : undefined
                }
              />
            )}
            <div className={styles.detailToc}>
              <SectionToc
                sections={sections}
                orientation="horizontal"
                appearance="surfaceLinks"
                scrollContainerRef={scrollContainerRef ?? workspaceScrollRef}
              />
            </div>
            <BasicInfoSection
              session={session}
              showEditButton={userRole === 'manager'}
              systems={systems}
              embedded
              sectionPrefix={prefix}
              onOptimisticNameChange={setOptimisticTitle}
            />
            <div id={`${prefix}-participants`}>
              <ParticipantsSection
                participants={session.participants}
                userRole={userRole}
                currentUserId={currentUserId}
                maxPlayer={session.maxParticipantCount ?? null}
                creatorUserId={session.creator.userId}
                sessionId={session.gameSessionId}
                sessionPhase={session.sessionPhase}
                embedded
              />
            </div>
            <div id={`${prefix}-tools`}>
              <ToolsSection
                links={session.links}
                userRole={userRole}
                sessionId={session.gameSessionId}
                embedded
              />
            </div>
            {userRole === 'manager' && (
              <div id={`${prefix}-memo`}>
                <GMNotesSection
                  memo={session.sessionMemo ?? null}
                  sessionId={session.gameSessionId}
                  showEditButton
                  embedded
                />
              </div>
            )}
            <div id={`${prefix}-timeline`}>
              <TimelineSection events={timeline} embedded />
            </div>
          </div>
          {showFooter && (
            <footer className={styles.detailFooter}>
              <div>
                <p className={styles.detailFooter_title}>
                  {session.sessionPhase === 'RECRUITING' &&
                  remainingSeatCount !== null
                    ? remainingSeatCount > 0
                      ? `あと${remainingSeatCount}人募集中`
                      : '満席'
                    : phaseLabel}
                </p>
                <p className={styles.detailFooter_note}>
                  {userRole === 'guest'
                    ? '募集内容をご確認のうえお申し込みください'
                    : participantStatus === 'PENDING'
                      ? '参加申請の承認をお待ちください'
                      : '参加中のセッションです'}
                </p>
              </div>
              <SessionActions {...actionProps} placement="footer" />
            </footer>
          )}
        </article>
      </div>
    </div>
  );
};

export type { SessionDetailContentProps };
