import {
  PageStoryFrame,
  pageStoryUser,
} from '../../../../.storybook/components/PageStoryFrame';
import { SessionWorkspace } from '../sessions/_components/SessionWorkspace/SessionWorkspace';
import {
  AsGuest as GuestContent,
  MultipleDates as MultipleDatesContent,
  AsParticipant as ParticipantContent,
} from '../sessions/[id]/_components/SessionDetailContent.stories';
import { SessionDetailPageContent } from '../sessions/[id]/_components/SessionDetailPageContent';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Recruitments/詳細',
  component: SessionDetailPageContent,
  parameters: {
    layout: 'fullscreen',
    nextjs: {
      appDirectory: true,
      navigation: { pathname: '/recruitments/01ARZ3NDEKTSV4RRFFQ69G5FAV' },
    },
  },
  args: { ...GuestContent.args, backHref: '/recruitments', isStandalone: true },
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
        <SessionWorkspace basePath="/recruitments" detail={null}>
          <Story />
        </SessionWorkspace>
      </PageStoryFrame>
    ),
  ],
} satisfies Meta<typeof SessionDetailPageContent>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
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
