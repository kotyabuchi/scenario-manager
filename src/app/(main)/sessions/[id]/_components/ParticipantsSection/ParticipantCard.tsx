import * as styles from '../../styles';
import { CharacterSheetEdit } from './CharacterSheetEdit';

import { ParticipantRoleBadge } from '@/components/blocks/ParticipantRoleBadge';
import { Avatar } from '@/components/elements/avatar';
import { ParticipantTypes } from '@/db/enum';

import type { SessionParticipantView } from '../../../interface';

type ParticipantCardProps = {
  sessionId: string;
  participant: SessionParticipantView;
  isCurrentUser: boolean;
  isSessionCreator: boolean;
  isManager?: boolean;
};

export const ParticipantCard = ({
  sessionId,
  participant,
  isCurrentUser,
  isSessionCreator,
  isManager = false,
}: ParticipantCardProps) => {
  const { user, participantType, characterSheetUrl } = participant;
  const displayName = user.nickname ?? user.userName;
  const isPlayer = participantType === ParticipantTypes.PLAYER.value;
  const hasCharacterSheet =
    participant.hasCharacterSheet ?? Boolean(characterSheetUrl);
  const showMissing =
    isPlayer && !hasCharacterSheet && (isManager || isCurrentUser);
  const status = !isPlayer
    ? '—'
    : hasCharacterSheet
      ? 'キャラシあり'
      : showMissing
        ? 'キャラシ未提出'
        : 'キャラシなし';

  return (
    <div className={styles.participants_item()}>
      <div className={styles.participants_left}>
        <div aria-hidden="true">
          <Avatar
            {...(user.image ? { src: user.image } : {})}
            alt=""
            size="lg"
            shape="square"
            initial={Array.from(displayName)[0] ?? ''}
          />
        </div>
        <div>
          <p className={styles.participants_name}>{displayName}</p>
          <p className={styles.participants_roles}>
            {isSessionCreator && <ParticipantRoleBadge participant="host" />}
            <ParticipantRoleBadge participant={participantType} />
          </p>
        </div>
      </div>

      {isCurrentUser && participantType !== ParticipantTypes.KEEPER.value ? (
        <CharacterSheetEdit
          sessionId={sessionId}
          characterSheetUrl={characterSheetUrl}
          participantType={participantType}
        />
      ) : isPlayer && characterSheetUrl ? (
        <a
          href={characterSheetUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.participants_csLink}
        >
          キャラシあり
        </a>
      ) : (
        <span
          className={styles.participants_sheetStatus({ missing: showMissing })}
        >
          {status}
        </span>
      )}
    </div>
  );
};

export type { ParticipantCardProps };
