import { mockSession } from '../../__mocks__/detailMocks';
import { SessionActionCard } from './SessionActionCard';

import { AuthPromptProvider } from '@/components/blocks/AuthPrompt';

import type { Meta, StoryObj } from '@storybook/react';

const viewerId = '01HPLAYER000000000000000001';

const meta = {
  title: 'Pages/Sessions/詳細/Components/SessionActionCard',
  component: SessionActionCard,
  decorators: [
    (Story) => (
      <AuthPromptProvider>
        <Story />
      </AuthPromptProvider>
    ),
  ],
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: { pathname: `/sessions/${mockSession.gameSessionId}` },
    },
  },
  args: {
    session: mockSession,
    userRole: 'guest',
    currentUserId: viewerId,
    confirmedCount: 2,
  },
} satisfies Meta<typeof SessionActionCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Guest: Story = {};

export const LoggedOutGuest: Story = {
  args: { currentUserId: null },
};

export const Pending: Story = {
  args: { userRole: 'participant', participantStatus: 'PENDING' },
};

export const Participant: Story = {
  args: { userRole: 'participant', participantStatus: 'CONFIRMED' },
};

export const AvailabilitySubmitted: Story = {
  args: { ...Participant.args, hasAvailabilitySubmission: true },
};

export const Full: Story = {
  args: { confirmedCount: mockSession.maxParticipantCount },
};
