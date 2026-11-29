import { fn } from '@storybook/test';

import { pageStoryUser } from '../../../../.storybook/components/PageStoryFrame';
import { SessionDetailSkeleton } from '../sessions/[id]/_components/SessionDetailSkeleton';
import {
  RecruitmentsStoryFrame,
  recruitmentDetailPath,
  recruitmentListArgs,
} from './__mocks__/RecruitmentsStoryFrame';
import { RecruitmentBrowse } from './_components/RecruitmentBrowse';
import { RecruitmentDetailContent } from './[id]/_components/RecruitmentDetailContent';
import detailStories from './[id]/_components/RecruitmentDetailContent/RecruitmentDetailContent.stories';
import ErrorPage from './error';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Recruitments/詳細',
  component: RecruitmentDetailContent,
  parameters: {
    layout: 'fullscreen',
    nextjs: {
      appDirectory: true,
      navigation: { pathname: recruitmentDetailPath },
    },
  },
  args: detailStories.args,
  decorators: [
    (Story, { args }) => (
      <RecruitmentsStoryFrame
        user={
          args.currentUserId
            ? { ...pageStoryUser, userId: args.currentUserId }
            : null
        }
        list={
          <RecruitmentBrowse
            {...recruitmentListArgs}
            viewerId={args.currentUserId}
          />
        }
      >
        <Story />
      </RecruitmentsStoryFrame>
    ),
  ],
  globals: { viewport: { value: 'desktop1920', isRotated: false } },
} satisfies Meta<typeof RecruitmentDetailContent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: 'PC' };
export const Mobile: Story = {
  name: 'スマホ',
  globals: { viewport: { value: 'smartphone390', isRotated: false } },
};
export const Guest: Story = {
  name: '未ログイン',
  args: { currentUserId: null },
};
export const Pending: Story = {
  name: '申請中',
  args: { participantStatus: 'PENDING' },
};
export const MultipleDates: Story = {
  name: '複数日程',
  args: {
    session: {
      ...detailStories.args.session,
      scheduleDate: '2026-11-08T20:00:00',
      scheduleTimeBlocks: [
        { startAt: '2026-11-08T11:00:00Z', endAt: '2026-11-08T14:00:00Z' },
        { startAt: '2026-11-10T11:00:00Z', endAt: '2026-11-10T14:00:00Z' },
      ],
    },
  },
};
export const Loading: Story = {
  render: () => <SessionDetailSkeleton />,
};
export const Failed: Story = {
  render: () => (
    <ErrorPage
      error={new Error('セッションの取得に失敗しました')}
      reset={fn()}
    />
  ),
};
