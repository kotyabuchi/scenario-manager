import {
  PageStoryFrame,
  pageStoryUser,
} from '../../../../../.storybook/components/PageStoryFrame';
import HomeLoading from '../loading';
import {
  mockActivities,
  mockCalendarDates,
  mockHomeDate,
  mockNewScenarios,
  mockNextSession,
  mockUpcomingSessions,
} from './_mocks';
import { HomeDashboard } from './HomeDashboard';
import { HomeGuest } from './HomeGuest';
import { HomeUnavailable } from './HomeUnavailable';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Home/ホーム',
  component: HomeDashboard,
  tags: ['autodocs'],
  decorators: [
    (Story, { args, parameters }) => (
      <PageStoryFrame
        user={
          parameters.homeGuest
            ? null
            : { ...pageStoryUser, nickname: args.userName }
        }
      >
        <Story />
      </PageStoryFrame>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
    nextjs: { navigation: { pathname: '/home' } },
  },
  args: {
    userName: 'たろう',
    today: mockHomeDate,
    todayLabel: '3月8日（日）',
    sessions: mockUpcomingSessions,
    nextSession: mockNextSession,
    scenarios: mockNewScenarios,
    activities: mockActivities,
    calendarDates: mockCalendarDates,
  },
} satisfies Meta<typeof HomeDashboard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: 'ログイン済み',
  globals: { viewport: { value: 'desktop1920', isRotated: false } },
};

export const Guest: Story = {
  name: 'ゲスト',
  parameters: { homeGuest: true },
  render: () => <HomeGuest />,
};

export const Empty: Story = {
  name: '予定なし',
  args: { sessions: [], nextSession: null, calendarDates: [] },
};

export const Mobile: Story = {
  name: 'スマホ',
  globals: { viewport: { value: 'smartphone390', isRotated: false } },
};

export const Unavailable: Story = {
  name: 'ホームの取得失敗',
  render: () => <HomeUnavailable />,
};

export const Loading: Story = {
  name: '読み込み中',
  render: () => <HomeLoading />,
};
