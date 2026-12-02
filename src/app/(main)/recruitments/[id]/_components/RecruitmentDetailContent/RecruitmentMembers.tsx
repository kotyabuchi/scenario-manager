import * as styles from './styles';

import { BrowsePanelHeader } from '@/components/blocks/BrowsePanel';
import { ParticipantRoleBadge } from '@/components/blocks/ParticipantRoleBadge';
import { Avatar } from '@/components/elements/avatar';
import { Badge } from '@/components/elements/badge';
import { Card } from '@/components/elements/card/card';
import { ParticipantStatuses, ParticipantTypes } from '@/db/enum';

import type { SessionDetailView } from '@/app/(main)/sessions/interface';

type RecruitmentMembersProps = {
  id: string;
  label: string;
  session: SessionDetailView;
};

/** 確定した参加者と、プレイヤーが入れる空き席を表示する。 */
export const RecruitmentMembers = ({
  id,
  label,
  session,
}: RecruitmentMembersProps) => {
  const participants = session.participants.filter(
    ({ participantStatus }) =>
      participantStatus === ParticipantStatuses.CONFIRMED.value,
  );
  const occupiedSeatCount = participants.filter(
    ({ participantType }) =>
      participantType !== ParticipantTypes.SPECTATOR.value,
  ).length;
  const hasCapacity = session.maxParticipantCount > 0;
  const emptySeats = Array.from(
    { length: hasCapacity ? session.remainingSeatCount : 0 },
    (_, index) => `empty-${index + 1}`,
  );

  return (
    <section id={id} aria-labelledby={`${id}-title`} className={styles.section}>
      <BrowsePanelHeader
        id={`${id}-title`}
        layout="detail"
        title={
          <>
            {label}{' '}
            <Badge size="sm" variant="muted">
              {hasCapacity
                ? `${occupiedSeatCount} / ${session.maxParticipantCount}人`
                : `${participants.length}人`}
            </Badge>
          </>
        }
      />
      {participants.length === 0 && emptySeats.length === 0 ? (
        <Card asChild radius="md" padding="none" className={styles.description}>
          <p>確定した参加者はいません</p>
        </Card>
      ) : (
        <ul className={styles.members_list}>
          {participants.map(({ user, userId, participantType }) => {
            const name = user.nickname || user.userName;
            return (
              <Card
                key={userId}
                asChild
                radius="md"
                padding="md"
                className={styles.members_card}
              >
                <li>
                  <Avatar
                    size="lg"
                    shape="square"
                    {...(user.image ? { src: user.image } : {})}
                    initial={Array.from(name)[0] ?? ''}
                  />
                  <strong className={styles.members_name}>{name}</strong>
                  <span className={styles.members_roles}>
                    {userId === session.creator.userId && (
                      <ParticipantRoleBadge participant="host" />
                    )}
                    <ParticipantRoleBadge participant={participantType} />
                  </span>
                </li>
              </Card>
            );
          })}
          {emptySeats.map((seat) => (
            <li key={seat} className={styles.members_emptyCard}>
              <span className={styles.members_emptyAvatar} aria-hidden="true" />
              空き席
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
