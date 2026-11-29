import { createMySession } from '../../__mocks__/sessionMocks';
import { EmptyState } from '../EmptyState';
import { SessionList } from '../SessionList';

import type { Meta, StoryObj } from '@storybook/react';

type PageMockProps = {
  variant: 'upcoming' | 'history';
  isEmpty: boolean;
};

const SessionListPageMock = ({ variant, isEmpty }: PageMockProps) => {
  if (isEmpty) {
    return <EmptyState type={variant} />;
  }

  return (
    <SessionList
      sessions={[
        createMySession({ myRole: 'KEEPER' }),
        createMySession({
          gameSessionId: '01HSESSION0000000000000002',
          sessionName: '星辰の間',
          myRole: 'PLAYER',
          sessionPhase: variant === 'history' ? 'COMPLETED' : 'RECRUITING',
        }),
      ]}
    />
  );
};

const meta = {
  title: 'Pages/Sessions/一覧/Components/PageMock',
  component: SessionListPageMock,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof SessionListPageMock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const UpcomingWithSessions: Story = {
  args: { variant: 'upcoming', isEmpty: false },
};

export const UpcomingEmpty: Story = {
  args: { variant: 'upcoming', isEmpty: true },
};

export const HistoryWithSessions: Story = {
  args: { variant: 'history', isEmpty: false },
};
