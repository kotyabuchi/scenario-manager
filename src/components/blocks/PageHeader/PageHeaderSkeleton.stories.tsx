import { PageHeaderSkeleton } from './PageHeaderSkeleton';

import { SkeletonStatus } from '@/components/elements/skeleton';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/PageHeader/Loading',
  component: PageHeaderSkeleton,
  decorators: [
    (Story) => (
      <SkeletonStatus label="ページを読み込み中">
        <Story />
      </SkeletonStatus>
    ),
  ],
} satisfies Meta<typeof PageHeaderSkeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Compact: Story = {};

export const Stacked: Story = {
  args: { withBackLabel: true, withDescription: true },
};
