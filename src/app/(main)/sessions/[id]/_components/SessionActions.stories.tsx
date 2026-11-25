import {
  PageStoryFrame,
  pageStoryUser,
} from '../../../../../../.storybook/components/PageStoryFrame';
import { mockSession } from '../__mocks__/detailMocks';
import { SessionActions } from './SessionActions';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Sessions/詳細/Components/SessionActions',
  component: SessionActions,
  decorators: [
    (Story, context) => (
      <PageStoryFrame
        user={context.args.currentUserId === null ? null : pageStoryUser}
      >
        <Story />
      </PageStoryFrame>
    ),
  ],
  args: {
    session: mockSession,
    userRole: 'manager',
    currentUserId: mockSession.creator.userId,
  },
} satisfies Meta<typeof SessionActions>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Phase: Story = {};
export const Participation: Story = {
  args: {
    userRole: 'guest',
    currentUserId: '01HPLAYER000000000000000001',
    placement: 'footer',
  },
};
export const Guest: Story = {
  args: { userRole: 'guest', currentUserId: null, placement: 'footer' },
};
