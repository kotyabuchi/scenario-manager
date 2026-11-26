import { SessionSection } from './SessionSection';

import type { Meta, StoryObj } from '@storybook/react';
import type { SessionWithKeeper } from '../interface';

const meta = {
  title: 'Pages/Scenarios/詳細/Components/SessionSection',
  component: SessionSection,
  parameters: {
    layout: 'padded',
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SessionSection>;

export default meta;
type Story = StoryObj<typeof meta>;

// モックデータ
const mockSessions: SessionWithKeeper[] = [
  {
    gameSessionId: 'session-1',
    sessionName: 'はじめてのCoC',
    sessionPhase: 'RECRUITING',
    keeper: {
      userId: 'user-1',
      nickname: 'たろう',
      image: null,
    },
    participantCount: 3,
    maxParticipantCount: 5,
    schedule: {
      date: '2024-02-10',
      startTime: null,
      endTime: null,
      endDate: null,
    },
  },
  {
    gameSessionId: 'session-2',
    sessionName: '',
    sessionPhase: 'IN_PROGRESS',
    keeper: {
      userId: 'user-2',
      nickname: 'はなこ',
      image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=hanako',
    },
    participantCount: 5,
    maxParticipantCount: 5,
    schedule: {
      date: '2024-01-20',
      startTime: null,
      endTime: null,
      endDate: null,
    },
  },
  {
    gameSessionId: 'session-3',
    sessionName: '初心者歓迎卓',
    sessionPhase: 'RECRUITING',
    keeper: {
      userId: 'user-3',
      nickname: 'じろう',
      image: null,
    },
    participantCount: 2,
    maxParticipantCount: null,
    schedule: null,
  },
  {
    gameSessionId: 'session-4',
    sessionName: '経験者向け',
    sessionPhase: 'COMPLETED',
    keeper: null,
    participantCount: 4,
    maxParticipantCount: 4,
    schedule: {
      date: '2024-01-05',
      startTime: null,
      endTime: null,
      endDate: null,
    },
  },
];

/**
 * 複数のセッションがある状態
 */
export const Default: Story = {
  args: {
    scenarioId: 'scenario-1',
    sessions: mockSessions,
  },
};

/**
 * セッションが1件のみ
 */
export const SingleSession: Story = {
  args: {
    scenarioId: 'scenario-1',
    sessions: mockSessions.slice(0, 1),
  },
};

/**
 * セッションがない状態（空状態）
 */
export const Empty: Story = {
  args: {
    scenarioId: 'scenario-1',
    sessions: [],
  },
};

/**
 * 多数のセッションがある状態（横スクロール確認用）
 */
export const ManySession: Story = {
  args: {
    scenarioId: 'scenario-1',
    sessions: [
      ...mockSessions,
      {
        gameSessionId: 'session-5',
        sessionName: '週末卓',
        sessionPhase: 'RECRUITING',
        keeper: {
          userId: 'user-5',
          nickname: 'さぶろう',
          image: null,
        },
        participantCount: 1,
        maxParticipantCount: 5,
        schedule: {
          date: '2024-02-15',
          startTime: null,
          endTime: null,
          endDate: null,
        },
      },
      {
        gameSessionId: 'session-6',
        sessionName: '平日夜卓',
        sessionPhase: 'RECRUITING',
        keeper: {
          userId: 'user-6',
          nickname: 'しろう',
          image: null,
        },
        participantCount: 2,
        maxParticipantCount: 5,
        schedule: {
          date: '2024-02-20',
          startTime: null,
          endTime: null,
          endDate: null,
        },
      },
    ],
  },
};
