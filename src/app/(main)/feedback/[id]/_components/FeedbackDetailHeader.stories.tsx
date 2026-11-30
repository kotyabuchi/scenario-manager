import { mockFeedbackDetail } from '../../_components/_mocks';
import { FeedbackDetailHeader } from './FeedbackDetailHeader';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Feedback/詳細/Components/FeedbackDetailHeader',
  component: FeedbackDetailHeader,
  args: {
    feedback: mockFeedbackDetail,
    headingId: 'feedback-title',
    isModerator: false,
  },
} satisfies Meta<typeof FeedbackDetailHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Moderator: Story = { args: { isModerator: true } };
