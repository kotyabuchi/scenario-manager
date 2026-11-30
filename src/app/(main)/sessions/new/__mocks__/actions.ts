import { fn } from 'storybook/test';
import { ulid } from 'ulid';

import { waitForMockAction } from '../../../../../../.storybook/mocks/actionDelay';

import { ok } from '@/types/result';

import type * as Actions from '../actions';

export const createSessionAction = fn<typeof Actions.createSessionAction>(
  async () => {
    await waitForMockAction();
    return ok({ gameSessionId: ulid() });
  },
);

export const createSessionAndRedirect = fn<
  typeof Actions.createSessionAndRedirect
>(async () => {
  await waitForMockAction();
  return ok(undefined);
});

export const searchUsersAction = fn<typeof Actions.searchUsersAction>(
  async () => {
    await waitForMockAction();
    return ok([]);
  },
);

export const searchScenariosForSessionAction = fn<
  typeof Actions.searchScenariosForSessionAction
>(async () => {
  await waitForMockAction();
  return ok([]);
});
