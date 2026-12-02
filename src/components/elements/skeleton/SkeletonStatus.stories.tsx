import { SkeletonStatus } from './SkeletonStatus';
import { Skeleton } from './skeleton';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/SkeletonStatus',
  component: SkeletonStatus,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta<typeof SkeletonStatus>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: '項目を読み込み中',
    children: <Skeleton lines={3} width={200} withA11y={false} />,
  },
};
