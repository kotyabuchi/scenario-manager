import { SessionCardSkeleton } from './SessionCardSkeleton';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/SessionCardSkeleton',
  component: SessionCardSkeleton,
  tags: ['autodocs'],
} satisfies Meta<typeof SessionCardSkeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { hasAction: true } };

export const Stacked: Story = {
  args: { layout: 'stacked', hasDescription: true },
};

export const Mobile: Story = {
  ...Default,
  globals: { viewport: { value: 'smartphone390', isRotated: false } },
};
