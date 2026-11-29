import { pageStoryUser } from '../../../../.storybook/components/PageStoryFrame';
import { SessionDetailContent } from '../sessions/[id]/_components/SessionDetailContent';
import { AsGuest as DetailContent } from '../sessions/[id]/_components/SessionDetailContent.stories';
import {
  RecruitmentsStoryFrame,
  recruitmentDetailPath,
  recruitmentFiltersQuery,
  recruitmentId,
  recruitmentListArgs,
} from './__mocks__/RecruitmentsStoryFrame';
import { RecruitmentBrowse } from './_components/RecruitmentBrowse';
import {
  Empty as EmptyContent,
  Failed as FailedContent,
  Loading as LoadingContent,
} from './_components/RecruitmentBrowse/RecruitmentBrowse.stories';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Recruitments/一覧',
  component: RecruitmentBrowse,
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true, navigation: { pathname: '/recruitments' } },
  },
  args: { ...recruitmentListArgs, viewerId: null },
  decorators: [
    (Story, { args, parameters }) => (
      <RecruitmentsStoryFrame
        user={
          args.viewerId ? { ...pageStoryUser, userId: args.viewerId } : null
        }
        searchParams={parameters.searchParams ?? ''}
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
} satisfies Meta<typeof RecruitmentBrowse>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: '既定' };
export const Mobile: Story = {
  name: 'スマホ',
  globals: { viewport: { value: 'smartphone390', isRotated: false } },
};
export const WithActiveFilters: Story = {
  name: '条件あり',
  parameters: { searchParams: recruitmentFiltersQuery },
};
export const DetailOpen: Story = {
  name: '詳細を開いた状態',
  parameters: {
    showDetail: true,
    nextjs: { navigation: { pathname: recruitmentDetailPath } },
  },
};
export const SignedIn: Story = {
  name: 'ログイン済み',
  args: { viewerId: pageStoryUser.userId },
};
export const Empty: Story = EmptyContent;
export const Loading: Story = LoadingContent;
export const Failed: Story = FailedContent;
