import {
  createMySession,
  createUpcomingSession,
} from '../../__mocks__/sessionMocks';
import { SessionCard } from './SessionCard';

import type { Meta, StoryObj } from '@storybook/react';

const confirmedSession = createUpcomingSession({
  scheduleDate: '2026-11-01',
  schedulePhase: 'CONFIRMED',
  scheduleTimeBlocks: [
    {
      startAt: '2026-11-01T20:00:00+09:00',
      endAt: '2026-11-01T23:00:00+09:00',
    },
  ],
  sessionPhase: 'PREPARATION',
  confirmedCount: 3,
  maxParticipantCount: 4,
  isHost: true,
  isOrganizer: true,
});

const meta = {
  title: 'Pages/Sessions/一覧/Components/SessionCard',
  component: SessionCard,
  tags: ['autodocs'],
  args: { session: confirmedSession },
} satisfies Meta<typeof SessionCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Confirmed: Story = {};

export const UpcomingNext: Story = {
  args: { nextStartsAt: '2026-11-01T20:00:00+09:00' },
};

export const AwaitingSchedule: Story = {
  args: {
    session: createUpcomingSession({
      myRole: 'PLAYER',
      sessionPhase: 'PREPARATION',
      actionLabel: 'スケジュールを提出',
      hasAvailabilitySubmission: false,
    }),
  },
};

export const PendingApplications: Story = {
  args: {
    session: createUpcomingSession({
      isHost: true,
      isOrganizer: true,
      pendingApplicationCount: 2,
      actionLabel: '申請を確認',
    }),
  },
};

export const AwaitingApproval: Story = {
  args: {
    session: createUpcomingSession({
      myRole: 'PLAYER',
      myParticipantStatus: 'PENDING',
      confirmedCount: 0,
      actionLabel: '承認待ち',
    }),
  },
};

export const NoCapacityLimit: Story = {
  args: {
    session: createUpcomingSession({ maxParticipantCount: 0 }),
  },
};

export const LongTitle: Story = {
  globals: { viewport: { value: 'smartphone390', isRotated: false } },
  args: {
    session: createUpcomingSession({
      sessionName:
        '失われた王国と月明かりの図書館で出会う人々の物語、第三章「冬至の夜に届いた十年越しの手紙」',
    }),
  },
};

export const History: Story = {
  args: {
    session: createMySession({
      ...confirmedSession,
      myRole: 'PLAYER',
      sessionPhase: 'COMPLETED',
      isReviewed: true,
      hasVideo: true,
    }),
    showMeta: true,
  },
};
