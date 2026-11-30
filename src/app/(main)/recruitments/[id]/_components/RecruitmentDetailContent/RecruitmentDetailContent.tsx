'use client';

import { BookOpen, Heart } from '@phosphor-icons/react/ssr';
import Link from 'next/link';
import { isNil } from 'ramda';

import { RecruitmentApplyCard } from '../RecruitmentApplyCard';
import { RecruitmentJoinSteps } from './RecruitmentJoinSteps';
import { RecruitmentMembers } from './RecruitmentMembers';
import { RecruitmentSummary } from './RecruitmentSummary';
import * as styles from './styles';

import { useSessionDetailScrollRef } from '@/app/(main)/sessions/_components/SessionBrowseShell/DetailScrollContext';
import { SessionDetailBackLink } from '@/app/(main)/sessions/[id]/_components/SessionDetailBackLink';
import {
  BrowsePanel,
  BrowsePanelHeader,
} from '@/components/blocks/BrowsePanel';
import { SectionToc } from '@/components/blocks/SectionToc';
import { Avatar } from '@/components/elements/avatar';
import { Badge } from '@/components/elements/badge';
import { Card } from '@/components/elements/card/card';
import { SessionPhases } from '@/db/enum';

import type { SessionDetailView } from '@/app/(main)/sessions/interface';
import type { RecruitmentApplyCardProps } from '../RecruitmentApplyCard';

type RecruitmentDetailContentProps = Pick<
  RecruitmentApplyCardProps,
  'onApply' | 'onCancel'
> & {
  session: SessionDetailView;
  currentUserId: string | null;
  participantStatus?: RecruitmentApplyCardProps['participantStatus'];
};

const about = { id: 'recruitment-about', label: '募集文' };
const members = { id: 'recruitment-members', label: '参加者' };
const steps = { id: 'recruitment-steps', label: '参加までの流れ' };
const tocSections = [about, members, steps];

const recruitmentDate = new Intl.DateTimeFormat('ja-JP', {
  month: 'long',
  day: 'numeric',
  timeZone: 'Asia/Tokyo',
});

/** 募集内容と参加申請を、同じ詳細ペインに表示する。 */
export const RecruitmentDetailContent = ({
  session,
  currentUserId,
  participantStatus,
  onApply,
  onCancel,
}: RecruitmentDetailContentProps) => {
  const scrollRef = useSessionDetailScrollRef();
  const isRecruiting = session.sessionPhase === SessionPhases.RECRUITING.value;
  const phase = SessionPhases[session.sessionPhase];
  const { keeper, scenario } = session;
  const keeperUser = session.participants.find(
    ({ userId }) => userId === keeper?.userId,
  )?.user;
  const keeperName = keeperUser?.nickname || keeper?.userName;
  const keeperImage = keeperUser?.image;

  const renderLayout: NonNullable<RecruitmentApplyCardProps['renderLayout']> = (
    card,
    isPending,
  ) => (
    <BrowsePanel
      layout="detail"
      detailLayout="withIntro"
      fixedHeader={
        <div className={styles.intro_back}>
          <SessionDetailBackLink />
        </div>
      }
    >
      <article className={styles.article}>
        <div className={styles.intro}>
          <header className={styles.intro_header}>
            <div className={styles.intro_badges}>
              <Badge variant={isRecruiting ? 'recruiting' : 'neutral'}>
                {phase.label}
              </Badge>
              {scenario?.system ? (
                <span className={styles.intro_system}>
                  {scenario.system.name}
                </span>
              ) : null}
              {session.isBeginnerFriendly ? (
                <span className={styles.intro_beginner}>
                  <Heart size={14} aria-hidden="true" />
                  初心者歓迎
                </span>
              ) : null}
              {isPending ? <Badge variant="neutral">申請中</Badge> : null}
            </div>
            <h1 className={styles.intro_title}>{session.sessionName}</h1>
            <div className={styles.intro_metadata}>
              {keeper && keeperName ? (
                <Link
                  href={`/users/${keeper.userId}`}
                  className={styles.intro_link}
                >
                  <Avatar
                    size="xs"
                    {...(keeperImage ? { src: keeperImage } : {})}
                    fallback={
                      <span aria-hidden="true">
                        {Array.from(keeperName)[0]}
                      </span>
                    }
                  />
                  <span>
                    GM <strong>{keeperName}</strong>
                  </span>
                </Link>
              ) : (
                <span>GM 未定</span>
              )}
              {scenario ? (
                <Link
                  href={`/scenarios/${scenario.scenarioId}`}
                  className={styles.intro_link}
                >
                  <BookOpen size={16} aria-hidden="true" />
                  <span>
                    シナリオ <strong>{scenario.name}</strong>
                  </span>
                </Link>
              ) : (
                <span>シナリオ未設定</span>
              )}
              <span>
                募集開始{' '}
                <time dateTime={session.createdAt}>
                  {recruitmentDate.format(new Date(session.createdAt))}
                </time>
              </span>
            </div>
          </header>
          <RecruitmentSummary session={session} />
        </div>

        <aside className={styles.aside} aria-label="募集の案内">
          {card}
          <SectionToc
            sections={tocSections}
            scrollContainerRef={scrollRef}
            appearance="rows"
          />
        </aside>

        <div className={styles.body} data-browse-panel-detail-body>
          <section
            id={about.id}
            aria-labelledby={`${about.id}-title`}
            className={styles.section}
          >
            <BrowsePanelHeader
              id={`${about.id}-title`}
              layout="detail"
              title={about.label}
            />
            <Card
              asChild
              radius="md"
              padding="none"
              className={styles.description}
            >
              <p>
                {session.sessionDescription?.trim() || '募集文はありません'}
              </p>
            </Card>
          </section>
          <RecruitmentMembers
            id={members.id}
            label={members.label}
            session={session}
          />
          <RecruitmentJoinSteps
            id={steps.id}
            label={steps.label}
            isPending={isPending}
          />
        </div>
      </article>
    </BrowsePanel>
  );

  return (
    <RecruitmentApplyCard
      sessionId={session.gameSessionId}
      sessionPhase={session.sessionPhase}
      hasKeeper={!isNil(keeper)}
      isLoggedIn={!isNil(currentUserId)}
      participantStatus={participantStatus}
      onApply={onApply}
      onCancel={onCancel}
      renderLayout={renderLayout}
    />
  );
};

export type { RecruitmentDetailContentProps };
