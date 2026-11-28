import {
  PageStoryFrame,
  pageStoryUser,
} from '../../../../../.storybook/components/PageStoryFrame';
import { SessionWorkspace } from '../_components/SessionWorkspace/SessionWorkspace';
import { SessionDetailContent } from './_components/SessionDetailContent';
import {
  Cancelled as CancelledContent,
  Completed as CompletedContent,
  Default as DefaultContent,
  Empty as EmptyContent,
  AsGuest as GuestContent,
  InProgress as InProgressContent,
  MultipleDates as MultipleDatesContent,
  AsParticipant as ParticipantContent,
  Preparation as PreparationContent,
} from './_components/SessionDetailContent.stories';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Sessions/詳細',
  component: SessionDetailContent,
  parameters: {
    layout: 'fullscreen',
    nextjs: {
      appDirectory: true,
      navigation: { pathname: '/sessions/01ARZ3NDEKTSV4RRFFQ69G5FAV' },
    },
  },
  args: { ...DefaultContent.args, isStandalone: true },
  decorators: [
    (Story, context) => (
      <PageStoryFrame
        user={
          context.args.currentUserId === null
            ? null
            : {
                ...pageStoryUser,
                userId: context.args.currentUserId ?? pageStoryUser.userId,
              }
        }
      >
        <SessionWorkspace basePath="/sessions" detail={null}>
          <Story />
        </SessionWorkspace>
      </PageStoryFrame>
    ),
  ],
} satisfies Meta<typeof SessionDetailContent>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const AsParticipant: Story = ParticipantContent;
export const AsGuest: Story = GuestContent;
export const Empty: Story = EmptyContent;
export const Preparation: Story = PreparationContent;
export const MultipleDates: Story = MultipleDatesContent;
export const InProgress: Story = InProgressContent;
export const Completed: Story = CompletedContent;
export const FromHistory: Story = {
  ...Completed,
  parameters: {
    nextjs: {
      navigation: {
        pathname: '/sessions/history/01ARZ3NDEKTSV4RRFFQ69G5FAV',
        query: { roles: 'keeper' },
      },
    },
  },
};
export const Cancelled: Story = CancelledContent;
