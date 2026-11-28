import { fn } from '@storybook/test';

import { pageStoryUser } from '../../../../.storybook/components/PageStoryFrame';
import { PublicTab } from '../sessions/_components/PublicTab';
import { SessionDetailContent } from '../sessions/[id]/_components/SessionDetailContent';
import {
  AsGuest as GuestContent,
  MultipleDates as MultipleDatesContent,
  AsParticipant as ParticipantContent,
} from '../sessions/[id]/_components/SessionDetailContent.stories';
import { SessionDetailSkeleton } from '../sessions/[id]/_components/SessionDetailSkeleton';
import {
  RecruitmentsStoryFrame,
  recruitmentDetailPath,
  recruitmentId,
  recruitmentListArgs,
} from './__mocks__/RecruitmentsStoryFrame';
import ErrorPage from './error';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Recruitments/詳細',
  component: SessionDetailContent,
  parameters: {
    layout: 'fullscreen',
    nextjs: {
      appDirectory: true,
      navigation: { pathname: recruitmentDetailPath },
    },
  },
  args: GuestContent.args,
  render: (args) => (
    <SessionDetailContent
      {...args}
      session={{ ...args.session, gameSessionId: recruitmentId }}
    />
  ),
  decorators: [
    (Story, { args }) => (
      <RecruitmentsStoryFrame
        user={
          args.currentUserId
            ? { ...pageStoryUser, userId: args.currentUserId }
            : null
        }
        list={
          <PublicTab
            {...recruitmentListArgs}
            viewerId={args.currentUserId}
            isLoggedIn={Boolean(args.currentUserId)}
          />
        }
      >
        <Story />
      </RecruitmentsStoryFrame>
    ),
  ],
  globals: { viewport: { value: 'desktop1920', isRotated: false } },
} satisfies Meta<typeof SessionDetailContent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Mobile: Story = {
  globals: { viewport: { value: 'smartphone390', isRotated: false } },
};
export const MultipleDates: Story = {
  args: {
    ...MultipleDatesContent.args,
    userRole: 'guest',
    currentUserId: null,
  },
};
export const AsParticipant: Story = { args: ParticipantContent.args };
export const SignedInGuest: Story = {
  args: { ...GuestContent.args, currentUserId: '01HVISITOR0000000000000001' },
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
