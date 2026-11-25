import {
  PageStoryFrame,
  pageStoryUser,
} from '../../../../../.storybook/components/PageStoryFrame';
import { SessionWorkspace } from '../_components/SessionWorkspace/SessionWorkspace';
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
import { SessionDetailPageContent } from './_components/SessionDetailPageContent';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Sessions/詳細',
  component: SessionDetailPageContent,
  parameters: {
    layout: 'fullscreen',
    nextjs: {
      appDirectory: true,
      navigation: { pathname: '/sessions/01ARZ3NDEKTSV4RRFFQ69G5FAV' },
    },
  },
  args: { ...DefaultContent.args, backHref: '/sessions', isStandalone: true },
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
} satisfies Meta<typeof SessionDetailPageContent>;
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
export const Cancelled: Story = CancelledContent;
