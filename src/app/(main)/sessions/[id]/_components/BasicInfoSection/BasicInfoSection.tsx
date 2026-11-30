'use client';

import { useOptimistic, useState } from 'react';
import {
  CalendarDotsIcon,
  Clock,
  PencilSimple,
  User,
  Users,
} from '@phosphor-icons/react/ssr';
import Image from 'next/image';
import Link from 'next/link';

import { updateBasicInfoAction } from '../../actions';
import * as styles from '../../styles';
import { BasicInfoEditForm } from './BasicInfoEditForm';

import { SessionSchedule } from '@/components/blocks/SessionSchedule';
import { FOLLOWERS_ONLY_LABEL } from '@/components/blocks/SessionVisibilitySwitch';
import { Badge } from '@/components/elements/badge';
import { Button } from '@/components/elements/button/button';
import { SessionVisibilities } from '@/db/enum';
import { toSessionSchedule } from '@/lib/sessionSchedule';

import type { ScenarioSystem, SessionDetailView } from '../../../interface';
import type { SessionBasicInfoValues } from '../../schema';

type BasicInfoSectionProps = {
  session: SessionDetailView;
  onUpdate?: typeof updateBasicInfoAction;
  showEditButton?: boolean;
  systems?: ScenarioSystem[];
  embedded?: boolean;
  showPageTitle?: boolean;
  sectionPrefix?: string;
  onOptimisticNameChange?: (name: string) => void;
};

export const BasicInfoSection = ({
  session,
  onUpdate = updateBasicInfoAction,
  showEditButton = false,
  systems = [],
  embedded = false,
  showPageTitle = false,
  sectionPrefix,
  onOptimisticNameChange,
}: BasicInfoSectionProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const initialInfo: SessionBasicInfoValues = {
    sessionName: session.sessionName,
    sessionDescription: session.sessionDescription,
    maxParticipantCount: session.maxParticipantCount,
    isBeginnerFriendly: session.isBeginnerFriendly,
    visibility: session.visibility,
    scenarioId: session.scenario?.scenarioId ?? null,
  };
  const [optimisticInfo, setOptimisticInfo] = useOptimistic(initialInfo);
  const canEditScenario =
    showEditButton &&
    (session.sessionPhase === 'RECRUITING' ||
      session.sessionPhase === 'PREPARATION');
  const gmUser = session.keeper ?? session.creator;
  const gmParticipant = session.participants.find(
    (p) => p.userId === gmUser?.userId,
  );
  const gmDisplayName = gmParticipant?.user.nickname ?? gmUser?.userName;
  const gmHandleName = gmParticipant?.user.userName ?? gmUser?.userName;
  const scheduleRows = toSessionSchedule(
    session.scheduleTimeBlocks,
    session.scheduleDate,
  );
  const description = (
    <>
      <p className={styles.basicInfo_description}>
        {optimisticInfo.sessionDescription}
      </p>
      {optimisticInfo.isBeginnerFriendly && (
        <Badge variant="success">初心者歓迎</Badge>
      )}
    </>
  );
  return (
    <>
      <section
        id={sectionPrefix ? `${sectionPrefix}-basic` : undefined}
        className={embedded ? styles.embeddedSection : styles.card}
      >
        {!embedded && <div className={styles.info_cardDecor} />}
        <div className={styles.info_cardInner}>
          <div
            className={styles.cardHeader}
            data-section-heading={embedded || undefined}
          >
            <div className={styles.cardTitle}>
              {embedded ? (
                <h2>基本情報</h2>
              ) : (
                <div>
                  <p className={styles.info_sectionLabel}>基本情報</p>
                  {showPageTitle ? (
                    <h1>{optimisticInfo.sessionName}</h1>
                  ) : (
                    <h2>{optimisticInfo.sessionName}</h2>
                  )}
                </div>
              )}
            </div>
            {showEditButton && !isEditing && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                status="secondary"
                prefix={<PencilSimple size={16} />}
                aria-label="基本情報を編集"
                onClick={() => setIsEditing(true)}
              >
                編集
              </Button>
            )}
          </div>
          {isEditing ? (
            <BasicInfoEditForm
              sessionId={session.gameSessionId}
              initialValues={optimisticInfo}
              expectedUpdatedAt={session.updatedAt}
              onUpdate={onUpdate}
              onSaved={() => setIsEditing(false)}
              onCancel={() => setIsEditing(false)}
              onOptimisticUpdate={(values) => {
                setOptimisticInfo(values);
                onOptimisticNameChange?.(values.sessionName);
              }}
              scenario={session.scenario}
              systems={canEditScenario ? systems : undefined}
            />
          ) : (
            <>
              <div className={styles.info_scheduleBlock}>
                <p className={styles.info_detailLabel}>
                  <CalendarDotsIcon size={16} aria-hidden="true" />
                  開催日程
                </p>
                <SessionSchedule rows={scheduleRows} size="detail" />
              </div>
              <div className={styles.info_details}>
                <div className={styles.info_detailItem}>
                  <span className={styles.info_detailLabel}>シナリオ</span>
                  {session.scenario ? (
                    <Link
                      href={`/scenarios/${session.scenario.scenarioId}`}
                      className={styles.info_scenarioName}
                    >
                      {session.scenario.name}
                    </Link>
                  ) : (
                    <p className={styles.info_valueText}>シナリオ未設定</p>
                  )}
                </div>
                {session.scenario &&
                  (session.scenario.minPlaytime ??
                    session.scenario.maxPlaytime) !== null && (
                    <div className={styles.info_detailItem}>
                      <span className={styles.info_detailLabel}>
                        <Clock size={16} aria-hidden="true" />
                        プレイ時間目安
                      </span>
                      <span className={styles.info_valueText}>
                        {session.scenario.minPlaytime !== null &&
                        session.scenario.maxPlaytime !== null
                          ? `${session.scenario.minPlaytime}〜${session.scenario.maxPlaytime}分`
                          : session.scenario.minPlaytime !== null
                            ? `${session.scenario.minPlaytime}分〜`
                            : `〜${session.scenario.maxPlaytime}分`}
                      </span>
                    </div>
                  )}
                <div className={styles.info_detailItem}>
                  <span className={styles.info_detailLabel}>
                    <Users size={16} aria-hidden="true" />
                    参加上限
                  </span>
                  <span className={styles.info_valueText}>
                    {optimisticInfo.maxParticipantCount === 0
                      ? '制限なし'
                      : `${optimisticInfo.maxParticipantCount}人`}
                  </span>
                </div>
                {optimisticInfo.visibility ===
                  SessionVisibilities.FOLLOWERS_ONLY.value && (
                  <div className={styles.info_detailItem}>
                    <span className={styles.info_detailLabel}>公開範囲</span>
                    <span className={styles.info_valueText}>
                      {FOLLOWERS_ONLY_LABEL}
                    </span>
                  </div>
                )}
                {gmUser && (
                  <div className={styles.info_detailItem}>
                    <span className={styles.info_detailLabel}>
                      ゲームマスター（GM）
                    </span>
                    <div className={styles.info_gm}>
                      <div className={styles.info_gmAvatar}>
                        {gmParticipant?.user.image ? (
                          <Image
                            src={gmParticipant.user.image}
                            alt={`${gmDisplayName ?? 'GM'}のアバター`}
                            width={40}
                            height={40}
                            sizes="40px"
                            className={styles.participants_avatarImage}
                          />
                        ) : (
                          <div className={styles.info_gmAvatarInner}>
                            <User size={24} aria-hidden="true" />
                          </div>
                        )}
                      </div>
                      <div>
                        <p className={styles.info_gmName}>{gmDisplayName}</p>
                        {gmHandleName && (
                          <p className={styles.info_gmSubtext}>
                            @{gmHandleName}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
              {!embedded && optimisticInfo.sessionDescription && description}
            </>
          )}
        </div>
      </section>
      {embedded && !isEditing && optimisticInfo.sessionDescription && (
        <section
          id={sectionPrefix ? `${sectionPrefix}-description` : undefined}
          className={styles.embeddedSection}
        >
          <div
            className={styles.cardHeader}
            data-section-heading={embedded || undefined}
          >
            <div className={styles.cardTitle}>
              <h2>募集内容</h2>
            </div>
          </div>
          {description}
        </section>
      )}
    </>
  );
};

export type { BasicInfoSectionProps };
