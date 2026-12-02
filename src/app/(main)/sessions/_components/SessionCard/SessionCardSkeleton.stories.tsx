import { SessionCardSkeleton } from './SessionCardSkeleton';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Sessions/一覧/Components/SessionCardSkeleton',
  component: SessionCardSkeleton,
  tags: ['autodocs'],
} satisfies Meta<typeof SessionCardSkeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Mobile: Story = {
  globals: { viewport: { value: 'smartphone390', isRotated: false } },
};
