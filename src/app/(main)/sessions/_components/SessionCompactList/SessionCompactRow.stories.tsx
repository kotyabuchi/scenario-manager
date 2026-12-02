import { createUpcomingSession } from '../../__mocks__/sessionMocks';
import { SessionCompactRow } from './SessionCompactRow';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Sessions/詳細/Components/SessionCompactRow',
  component: SessionCompactRow,
  args: {
    session: createUpcomingSession({
      scheduleDate: '2026-11-08T13:00:00',
      schedulePhase: 'CONFIRMED',
      sessionPhase: 'PREPARATION',
      myRole: 'PLAYER',
    }),
    listQuery: '',
  },
} satisfies Meta<typeof SessionCompactRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Selected: Story = { args: { isSelected: true } };
export const Pending: Story = {
  args: {
    session: createUpcomingSession({ isHost: true, isOrganizer: true }),
  },
};
