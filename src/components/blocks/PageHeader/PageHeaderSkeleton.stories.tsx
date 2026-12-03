import { PageHeaderSkeleton } from './PageHeaderSkeleton';

import { SkeletonStatus } from '@/components/elements/skeleton';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Blocks/PageHeaderSkeleton',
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

export const Compact: Story = { name: '最小' };

export const Stacked: Story = {
  name: '縦に並べる',
  args: { withBackLabel: true, withDescription: true },
};
