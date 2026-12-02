import { createPublicSession } from '../../../sessions/__mocks__/sessionMocks';
import { RecruitmentCompactRow } from './RecruitmentCompactRow';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Recruitments/詳細/Components/RecruitmentCompactRow',
  component: RecruitmentCompactRow,
  args: {
    session: createPublicSession({ scheduleDate: '2026-12-13' }),
    listQuery: '',
    isSelected: false,
  },
} satisfies Meta<typeof RecruitmentCompactRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Selected: Story = { args: { isSelected: true } };

export const Pending: Story = {
  args: { session: createPublicSession({ scheduleDate: null }) },
};
