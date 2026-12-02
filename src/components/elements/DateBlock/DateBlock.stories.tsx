import { DateBlock } from './DateBlock';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/DateBlock',
  component: DateBlock,
  parameters: { layout: 'centered' },
  args: { date: '2026-12-06' },
} satisfies Meta<typeof DateBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Large: Story = {};

export const Small: Story = { args: { size: 'small' } };

export const MonthGrouped: Story = { args: { size: 'monthGrouped' } };

export const Pending: Story = { args: { date: null } };

export const SmallPending: Story = { args: { date: null, size: 'small' } };

export const Selected: Story = {
  args: { size: 'small', isHighlighted: true },
};

export const SelectedPending: Story = {
  args: { date: null, size: 'small', isHighlighted: true },
};

export const Loading: Story = { args: { isLoading: true } };
