import { FeedbackStoryFrame } from '../__mocks__/FeedbackStoryFrame';
import {
  authorFeedback,
  feedbackCounts,
  feedbackViewerId,
  fetchStoryFeedbacks,
} from '../__mocks__/feedbackMocks';
import { mockComments, mockFeedbackDetail } from '../_components/_mocks';
import { FeedbackBrowse } from '../_components/FeedbackBrowse';
import { FeedbackDetail } from './_components/FeedbackDetail';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Feedback/詳細',
  component: FeedbackDetail,
  parameters: {
    layout: 'fullscreen',
    nextjs: {
      appDirectory: true,
      navigation: { pathname: `/feedback/${mockFeedbackDetail.feedbackId}` },
    },
  },
  args: {
    feedback: { ...mockFeedbackDetail, mergedFeedbacks: [] },
    isAuthor: false,
    isModerator: false,
    isLoggedIn: true,
    listQuery: '',
  },
  decorators: [
    (Story, { args }) => (
      <FeedbackStoryFrame
        searchParams={args.listQuery}
        user={{
          userId: feedbackViewerId,
          discordId: '100000000',
          nickname: args.isModerator ? '運営' : 'GM太郎',
          avatar: null,
          role: args.isModerator ? 'MODERATOR' : 'MEMBER',
        }}
        list={
          <FeedbackBrowse
            viewerId={feedbackViewerId}
            counts={feedbackCounts}
            fetcher={fetchStoryFeedbacks}
          />
        }
      >
        <Story />
      </FeedbackStoryFrame>
    ),
  ],
  globals: { viewport: { value: 'desktop1920', isRotated: false } },
} satisfies Meta<typeof FeedbackDetail>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AsAuthor: Story = {
  name: '作者',
  args: {
    isAuthor: true,
    feedback: {
      ...authorFeedback,
      comments: mockComments.slice(0, 1).map((comment) => ({
        ...comment,
        feedbackId: authorFeedback.feedbackId,
      })),
      updatedAt: authorFeedback.createdAt,
      mergedFeedbacks: [],
    },
  },
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: { pathname: `/feedback/${authorFeedback.feedbackId}` },
    },
  },
};

export const AsUser: Story = { name: '他の人' };

export const AsModerator: Story = {
  name: '運営',
  args: {
    isModerator: true,
    feedback: {
      ...mockFeedbackDetail,
      mergedFeedbacks: [],
      adminNote: '次のアップデートで対応予定です。',
    },
  },
};

export const MergedFeedback: Story = {
  name: '統合あり',
  args: { feedback: mockFeedbackDetail },
};

export const NoComments: Story = {
  name: 'コメントなし',
  args: {
    feedback: {
      ...mockFeedbackDetail,
      commentCount: 0,
      comments: [],
      mergedFeedbacks: [],
    },
  },
};

export const Mobile: Story = {
  name: 'スマホ',
  globals: { viewport: { value: 'smartphone390', isRotated: false } },
};
