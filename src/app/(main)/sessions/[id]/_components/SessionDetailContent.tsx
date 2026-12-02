'use client';

import { useId, useOptimistic, useRef } from 'react';
import Link from 'next/link';
import { isNil } from 'ramda';

import { countConfirmedParticipants } from '../../participantCount';
import {
  getSessionCardPhaseLabel,
  phaseBadgeVariant,
} from '../../sessionCardLabels';
import * as styles from '../styles';
import { BasicInfoSection } from './BasicInfoSection';
import { GMNotesSection } from './GMNotesSection';
import { ParticipantsSection } from './ParticipantsSection';
import { SessionActions } from './SessionActions';
import { SessionCountdownCard } from './SessionCountdownCard';
import { SessionDetailBackLink } from './SessionDetailBackLink';
import { SessionDetailFrame } from './SessionDetailFrame';
import { SessionPhaseStepper } from './SessionPhaseStepper';
import { SessionStats } from './SessionStats';
import { getAvailableSessionActions } from './sessionActionsModel';
import { TimelineSection } from './TimelineSection';
import { ToolsSection } from './ToolsSection';

import { BrowsePanelToc } from '@/components/blocks/BrowsePanel/BrowsePanelToc';
import { SectionToc } from '@/components/blocks/SectionToc';
import { Badge } from '@/components/elements/badge';
import {
  compareSessionSchedules,
  toSessionSchedule,
} from '@/lib/sessionSchedule';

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
  /** サーバーが決めた日本時間の今日（YYYY-MM-DD）。 */
  today: string;
  /** 現在のユーザーの参加ステータス */
  participantStatus?:
    | Database['public']['Enums']['participant_status']
    | undefined;
  hasAvailabilitySubmission?: boolean;
  /** システム一覧（シナリオ検索モーダル用） */
  systems?: ScenarioSystem[];
};

export const SessionDetailContent = ({
  session,
  timeline,
  userRole,
  currentUserId,
  today,
  participantStatus,
  hasAvailabilitySubmission = false,
  systems = [],
}: SessionDetailContentProps) => {
  const [optimisticTitle, setOptimisticTitle] = useOptimistic(
    session.sessionName,
  );
  const titleRef = useRef<HTMLHeadingElement>(null);
  const tocTitleId = useId();
  const isManager = userRole === 'manager';
  const prefix = `session-${session.gameSessionId}`;
  const sections = [
    { id: `${prefix}-basic`, label: '基本情報' },
    ...(session.sessionDescription
      ? [{ id: `${prefix}-description`, label: '募集内容' }]
      : []),
    { id: `${prefix}-participants`, label: '参加者' },
    { id: `${prefix}-tools`, label: '会場・ツール' },
    ...(isManager ? [{ id: `${prefix}-memo`, label: 'GMメモ' }] : []),
    { id: `${prefix}-timeline`, label: 'タイムライン' },
  ];
  const confirmedCount = countConfirmedParticipants(session.participants);
  const schedules = toSessionSchedule(
    session.scheduleTimeBlocks,
    session.scheduleDate,
  ).sort(compareSessionSchedules);
  const schedule =
    schedules.find(({ date }) => date >= today) ?? schedules[0] ?? null;
  const remainingSeatCount =
    session.maxParticipantCount > 0
      ? Math.max(0, session.maxParticipantCount - confirmedCount)
      : null;
  const phaseLabel = getSessionCardPhaseLabel(session.sessionPhase);
  const actionProps = {
    session,
    userRole,
    currentUserId,
    participantStatus,
    hasAvailabilitySubmission,
  };
  const showFooter =
    !isManager &&
    getAvailableSessionActions(
      session.sessionPhase,
      session.schedulePhase,
      userRole,
      participantStatus,
      session.gameSessionId,
      hasAvailabilitySubmission,
    ).length > 0;
  return (
    <SessionDetailFrame
      backBar={<SessionDetailBackLink hideInTwoPane={!isNil(currentUserId)} />}
      mobileToc={<BrowsePanelToc sections={sections} titleRef={titleRef} />}
      aside={
        <>
          <div>
            <h2 id={tocTitleId} className={styles.detailTocTitle}>
              目次
            </h2>
            <SectionToc
              sections={sections}
              appearance="rows"
              ariaLabelledBy={tocTitleId}
            />
          </div>
          <SessionCountdownCard
            session={session}
            schedule={schedule}
            today={today}
            confirmedCount={confirmedCount}
            userRole={userRole}
          />
        </>
      }
      footer={
        showFooter && (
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
        )
      }
    >
      <header className={styles.detailIntro}>
        {session.scenario?.system && (
          <p className={styles.detailSystem}>{session.scenario.system.name}</p>
        )}
        <h1 ref={titleRef} tabIndex={-1} className={styles.detailTitle}>
          {optimisticTitle}
        </h1>
        <div className={styles.detailChips}>
          <Badge
            className={styles.detailChip}
            variant={phaseBadgeVariant[session.sessionPhase]}
          >
            {phaseLabel}
          </Badge>
          {session.isBeginnerFriendly && (
            <Badge className={styles.detailChip}>初心者歓迎</Badge>
          )}
          {isManager && (
            <Badge className={styles.detailChip}>あなたが主催</Badge>
          )}
        </div>
        {session.scenario ? (
          <p className={styles.detailScenario}>
            {'シナリオ: '}
            <Link
              href={`/scenarios/${session.scenario.scenarioId}`}
              className={styles.detailScenarioLink}
            >
              {session.scenario.name}
            </Link>
          </p>
        ) : null}
      </header>
      {isManager ? (
        <SessionPhaseStepper
          phase={session.sessionPhase}
          actions={<SessionActions {...actionProps} />}
        />
      ) : null}
      <SessionStats
        session={session}
        schedule={schedule}
        schedules={schedules}
        confirmedCount={confirmedCount}
      />
      <BasicInfoSection
        session={session}
        showEditButton={isManager}
        systems={systems}
        sectionPrefix={prefix}
        onOptimisticNameChange={setOptimisticTitle}
      />
      <hr className={styles.subtleHr} />
      <div id={`${prefix}-participants`}>
        <ParticipantsSection
          participants={session.participants}
          userRole={userRole}
          currentUserId={currentUserId}
          maxPlayer={session.maxParticipantCount}
          creatorUserId={session.creator.userId}
          sessionId={session.gameSessionId}
          sessionPhase={session.sessionPhase}
        />
      </div>
      <div id={`${prefix}-tools`}>
        <ToolsSection
          links={session.links}
          userRole={userRole}
          sessionId={session.gameSessionId}
        />
      </div>
      {isManager && (
        <div id={`${prefix}-memo`}>
          <GMNotesSection
            memo={session.sessionMemo ?? null}
            sessionId={session.gameSessionId}
            showEditButton
          />
        </div>
      )}
      <hr className={styles.subtleHr} />
      <div id={`${prefix}-timeline`}>
        <TimelineSection events={timeline} />
      </div>
    </SessionDetailFrame>
  );
};

export type { SessionDetailContentProps };
