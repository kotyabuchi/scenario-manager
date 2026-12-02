import { RecruitmentCardSkeleton } from './RecruitmentCardSkeleton';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Recruitments/一覧/Components/RecruitmentCardSkeleton',
  component: RecruitmentCardSkeleton,
} satisfies Meta<typeof RecruitmentCardSkeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
