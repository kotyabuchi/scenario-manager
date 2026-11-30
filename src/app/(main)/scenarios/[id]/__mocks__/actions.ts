import { fn } from 'storybook/test';

import { waitForMockAction } from '../../../../../../.storybook/mocks/actionDelay';

import type * as Actions from '../actions';

export const toggleFavoriteForCurrentUserAction = fn<
  typeof Actions.toggleFavoriteForCurrentUserAction
>(async () => {
  await waitForMockAction();
});

export const togglePlayedForCurrentUserAction = fn<
  typeof Actions.togglePlayedForCurrentUserAction
>(async () => {
  await waitForMockAction();
});
