import { FeedbackDetailSkeleton } from './FeedbackDetailSkeleton';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Feedback/詳細/Components/Loading',
  component: FeedbackDetailSkeleton,
  parameters: { layout: 'fullscreen' },
  globals: { viewport: { value: 'desktop1920', isRotated: false } },
} satisfies Meta<typeof FeedbackDetailSkeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Mobile: Story = {
  globals: { viewport: { value: 'smartphone390', isRotated: false } },
};
