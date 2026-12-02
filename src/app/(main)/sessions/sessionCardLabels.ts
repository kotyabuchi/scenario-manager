import { isNil } from 'ramda';

import { SessionPhases } from '@/db/enum';

import type { BadgeVariant } from '@/components/elements/badge';
import type { MySessionWithRole } from './interface';

const roleLabels = {
  KEEPER: 'GM',
  PLAYER: 'PL',
  SPECTATOR: '観戦',
} satisfies Record<NonNullable<MySessionWithRole['myRole']>, string>;

export const phaseBadgeVariant = {
  RECRUITING: 'recruiting',
  PREPARATION: 'warning',
  IN_PROGRESS: 'success',
  COMPLETED: 'neutral',
  CANCELLED: 'error',
} satisfies Record<MySessionWithRole['sessionPhase'], BadgeVariant>;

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
