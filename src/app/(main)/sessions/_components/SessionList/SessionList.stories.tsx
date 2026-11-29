import { createMySession } from '../../__mocks__/sessionMocks';
import { SessionList } from './SessionList';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Sessions/一覧/Components/SessionList',
  component: SessionList,
  tags: ['autodocs'],
} satisfies Meta<typeof SessionList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const MySessions: Story = {
  args: {
    sessions: [
      createMySession({
        myRole: 'KEEPER',
        sessionPhase: 'RECRUITING',
      }),
      createMySession({
        gameSessionId: '01HSESSION0000000000000002',
        sessionName: '星辰の間',
        myRole: 'PLAYER',
        sessionPhase: 'PREPARATION',
      }),
    ],
  },
};

export const EmptyList: Story = {
  args: {
    sessions: [],
  },
};
