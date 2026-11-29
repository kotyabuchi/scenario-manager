import { ParticipantTypes } from '@/db/enum';

import type { Enums } from '@/db/types';

type ParticipantTypeOption = {
  value: Enums<'participant_type'>;
  label: string;
  description: string;
};

const PARTICIPANT_TYPE_OPTIONS: readonly ParticipantTypeOption[] = [
  {
    value: ParticipantTypes.KEEPER.value,
    label: 'GM',
    description: 'このセッションの GM を担当します',
  },
  {
    ...ParticipantTypes.PLAYER,
    description: 'キャラクターを操作して参加します',
  },
  {
    ...ParticipantTypes.SPECTATOR,
    description: '席は使わず、見学として参加します',
  },
];

/** 募集の GM の有無に応じて、参加申請で選べる参加タイプを返す。 */
export const getParticipantTypeOptions = (
  hasKeeper: boolean,
): readonly ParticipantTypeOption[] =>
  hasKeeper
    ? PARTICIPANT_TYPE_OPTIONS.filter(
        ({ value }) => value !== ParticipantTypes.KEEPER.value,
      )
    : PARTICIPANT_TYPE_OPTIONS;
