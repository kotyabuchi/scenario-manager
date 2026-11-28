import { pageStoryUser } from '../../../../.storybook/components/PageStoryFrame';
import { PublicTab } from '../sessions/_components/PublicTab';
import {
  Empty as EmptyContent,
  Failed as FailedContent,
  Loading as LoadingContent,
} from '../sessions/_components/PublicTab/PublicTab.stories';
import { SessionDetailContent } from '../sessions/[id]/_components/SessionDetailContent';
import { AsGuest as DetailContent } from '../sessions/[id]/_components/SessionDetailContent.stories';
import {
  RecruitmentsStoryFrame,
  recruitmentDetailPath,
  recruitmentId,
  recruitmentListArgs,
} from './__mocks__/RecruitmentsStoryFrame';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Recruitments/一覧',
  component: PublicTab,
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true, navigation: { pathname: '/recruitments' } },
  },
  args: { ...recruitmentListArgs, isLoggedIn: false, viewerId: null },
  decorators: [
    (Story, { args, parameters }) => (
      <RecruitmentsStoryFrame
        user={args.isLoggedIn ? pageStoryUser : null}
        list={<Story />}
      >
        {parameters.showDetail === true ? (
          <SessionDetailContent
            {...DetailContent.args}
            session={{
              ...DetailContent.args.session,
              gameSessionId: recruitmentId,
            }}
          />
        ) : null}
      </RecruitmentsStoryFrame>
    ),
  ],
  globals: { viewport: { value: 'desktop1920', isRotated: false } },
} satisfies Meta<typeof PublicTab>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Mobile: Story = {
  globals: { viewport: { value: 'smartphone390', isRotated: false } },
};
export const DetailOpen: Story = {
  parameters: {
    showDetail: true,
    nextjs: { navigation: { pathname: recruitmentDetailPath } },
  },
};
export const SignedIn: Story = {
  args: { isLoggedIn: true, viewerId: pageStoryUser.userId },
};
export const Empty: Story = EmptyContent;
export const Loading: Story = LoadingContent;
export const Failed: Story = FailedContent;
