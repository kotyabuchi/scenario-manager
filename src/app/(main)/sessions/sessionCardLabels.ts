import { isNil } from 'ramda';

import type { ParticipantRole } from '@/components/blocks/ParticipantRoleBadge/labels';
import type { MySessionWithRole } from './interface';

export const getSessionCardTitle = (session: MySessionWithRole) =>
  session.sessionName || session.scenario?.name || '';

export const getSessionCardRoles = ({
  isOrganizer,
  myRole,
}: MySessionWithRole) => {
  const roles: ParticipantRole[] = [];
  if (isOrganizer) roles.push('host');
  if (!isNil(myRole)) roles.push(myRole);
  return roles;
};
