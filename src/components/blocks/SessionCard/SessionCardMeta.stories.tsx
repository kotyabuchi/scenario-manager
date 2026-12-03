import { Clock, Users } from '@phosphor-icons/react/ssr';

import { SessionCardMeta } from './SessionCardMeta';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/SessionCard/Meta',
  component: SessionCardMeta,
  args: { icon: <Clock />, children: '20:00〜23:00' },
} satisfies Meta<typeof SessionCardMeta>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithScreenReaderLabel: Story = {
  args: {
    icon: <Users />,
    children: '3 / 4人',
    screenReaderLabel: '参加者',
  },
};
