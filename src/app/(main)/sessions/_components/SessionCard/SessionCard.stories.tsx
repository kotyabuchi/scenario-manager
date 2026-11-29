import { createMySession } from '../../__mocks__/sessionMocks';
import { SessionCard } from './SessionCard';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Sessions/一覧/Components/SessionCard',
  component: SessionCard,
  tags: ['autodocs'],
} satisfies Meta<typeof SessionCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const MyUpcoming: Story = {
  args: {
    session: createMySession({
      myRole: 'KEEPER',
      sessionPhase: 'RECRUITING',
    }),
  },
};

export const MyAsPlayer: Story = {
  args: {
    session: createMySession({
      myRole: 'PLAYER',
      sessionPhase: 'PREPARATION',
    }),
  },
};

export const MyHistory: Story = {
  args: {
    session: createMySession({
      myRole: 'PLAYER',
      sessionPhase: 'COMPLETED',
    }),
    showMeta: true,
  },
};
