import { SessionBrowseSkeleton } from './SessionBrowseSkeleton';
import { SessionShell } from './SessionShell';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Sessions/一覧/Components/SessionBrowseSkeleton',
  component: SessionBrowseSkeleton,
  parameters: { layout: 'fullscreen' },
  globals: { viewport: { value: 'desktop1920', isRotated: false } },
} satisfies Meta<typeof SessionBrowseSkeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Upcoming: Story = {
  name: '予定',
  args: { variant: 'upcoming' },
  parameters: {
    nextjs: { appDirectory: true, navigation: { pathname: '/sessions' } },
  },
  render: (args) => (
    <SessionShell
      basePath="/sessions"
      list={<SessionBrowseSkeleton {...args} />}
    />
  ),
};

export const DetailOpen: Story = {
  name: '詳細を開いた状態',
  ...Upcoming,
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: { pathname: '/sessions/01ARZ3NDEKTSV4RRFFQ69G5FAV' },
    },
  },
};

export const History: Story = {
  name: '履歴',
  args: { variant: 'history' },
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: { pathname: '/sessions/history' },
    },
  },
  render: (args) => (
    <SessionShell
      basePath="/sessions/history"
      list={<SessionBrowseSkeleton {...args} />}
    />
  ),
};
