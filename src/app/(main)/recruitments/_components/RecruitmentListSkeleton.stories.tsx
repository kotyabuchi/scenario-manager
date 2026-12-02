import { RecruitmentListSkeleton } from './RecruitmentListSkeleton';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Recruitments/一覧/Components/RecruitmentListSkeleton',
  component: RecruitmentListSkeleton,
} satisfies Meta<typeof RecruitmentListSkeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Compact: Story = { args: { compact: true } };
