import { fn } from 'storybook/test';
import { ulid } from 'ulid';

import { waitForMockAction } from '../../../../../.storybook/mocks/actionDelay';

import type * as Actions from '../actions';

export const registerUser = fn<typeof Actions.registerUser>(async () => {
  await waitForMockAction();
  return { success: true, userId: ulid() };
});
