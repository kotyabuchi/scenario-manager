import { ReviewCardSkeleton } from './ReviewCardSkeleton';

import { SkeletonStatus } from '@/components/elements/skeleton';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/Blocks/ReviewCardSkeleton',
  component: ReviewCardSkeleton,
  decorators: [
    (Story) => (
      <SkeletonStatus label="レビューを読み込み中">
        <Story />
      </SkeletonStatus>
    ),
  ],
} satisfies Meta<typeof ReviewCardSkeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Scenario: Story = { args: { showAuthor: true } };
export const Profile: Story = {};
