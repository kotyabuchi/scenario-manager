import { RecruitmentCardSkeleton } from './RecruitmentCardSkeleton';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/RecruitmentCard/Skeleton',
  component: RecruitmentCardSkeleton,
} satisfies Meta<typeof RecruitmentCardSkeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
