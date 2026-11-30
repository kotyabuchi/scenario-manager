import { VoteButton } from './VoteButton';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Feedback/一覧/Components/VoteButton',
  component: VoteButton,
  parameters: { layout: 'centered' },
  args: {
    feedbackId: 'feedback-1',
    initialHasVoted: false,
    initialVoteCount: 12,
  },
  tags: ['autodocs'],
} satisfies Meta<typeof VoteButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Voted: Story = {
  args: { initialHasVoted: true, initialVoteCount: 42 },
};

export const ZeroVotes: Story = {
  args: { initialVoteCount: 0 },
};

export const Large: Story = {
  args: { size: 'large', initialHasVoted: true },
};
