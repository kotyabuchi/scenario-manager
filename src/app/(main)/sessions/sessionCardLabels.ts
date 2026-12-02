import { isNil } from 'ramda';

import { SessionPhases } from '@/db/enum';

import type { MySessionWithRole } from './interface';

const roleLabels = {
  KEEPER: 'GM',
  PLAYER: 'PL',
  SPECTATOR: '観戦',
} satisfies Record<NonNullable<MySessionWithRole['myRole']>, string>;

export const getSessionCardTitle = (session: MySessionWithRole) =>
  session.sessionName || session.scenario?.name || '';

export const getSessionCardRoles = ({ isHost, myRole }: MySessionWithRole) => {
  const roles: string[] = [];
  if (isHost) roles.push('主催');
  if (!isNil(myRole)) roles.push(roleLabels[myRole]);
  return roles;
};

export const getSessionCardPhaseLabel = (
  phase: MySessionWithRole['sessionPhase'],
) => SessionPhases[phase]?.label ?? phase;
