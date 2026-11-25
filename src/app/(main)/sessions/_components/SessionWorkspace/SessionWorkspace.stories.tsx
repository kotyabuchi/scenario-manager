import { createPublicSession } from '../../__mocks__/sessionMocks';
import { mockSession, mockTimeline } from '../../[id]/__mocks__/detailMocks';
import { SessionDetailContent } from '../../[id]/_components/SessionDetailContent';
import { SessionList } from '../SessionList';
import { SessionListSessionProvider } from '../SessionListSession';
import { SessionWorkspace } from './SessionWorkspace';
import { SessionDetailPresence } from './SessionWorkspaceContext';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Sessions/一覧/Components/SessionWorkspace',
  component: SessionWorkspace,
  decorators: [
    (Story) => (
      <SessionListSessionProvider>
        <Story />
      </SessionListSessionProvider>
    ),
  ],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof SessionWorkspace>;
export default meta;
type Story = StoryObj<typeof meta>;
export const List: Story = {
  args: {
    basePath: '/sessions',
    children: <p>セッション一覧</p>,
    detail: null,
  },
};

export const DetailOpen: Story = {
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: { pathname: '/recruitments/01ARZ3NDEKTSV4RRFFQ69G5FAV' },
    },
  },
  args: {
    basePath: '/recruitments',
    children: (
      <SessionList
        variant="public"
        sessions={[
          createPublicSession({ gameSessionId: '01ARZ3NDEKTSV4RRFFQ69G5FAV' }),
          createPublicSession({ gameSessionId: '01ARZ3NDEKTSV4RRFFQ69G5FAW' }),
          createPublicSession({ gameSessionId: '01ARZ3NDEKTSV4RRFFQ69G5FAX' }),
        ]}
      />
    ),
    detail: (
      <SessionDetailPresence>
        <SessionDetailContent
          session={mockSession}
          timeline={mockTimeline}
          userRole="manager"
          currentUserId="01HKEEPER00000000000000001"
        />
      </SessionDetailPresence>
    ),
  },
};
