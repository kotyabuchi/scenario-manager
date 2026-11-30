import { fn } from 'storybook/test';

import { waitForMockAction } from '../../../../../../../.storybook/mocks/actionDelay';

import { ok } from '@/types/result';

import type * as Actions from '../actions';

export const approveApplicationAction = fn<
  typeof Actions.approveApplicationAction
>(async () => {
  await waitForMockAction();
  return ok(undefined);
});

export const rejectApplicationAction = fn<
  typeof Actions.rejectApplicationAction
>(async () => {
  await waitForMockAction();
  return ok(undefined);
});
