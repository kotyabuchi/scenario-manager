import { SeatMeter } from './SeatMeter';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Sessions/参加申請管理/Components/SeatMeter',
  component: SeatMeter,
  args: { max: 4, occupied: 2 },
} satisfies Meta<typeof SeatMeter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Full: Story = { args: { occupied: 4 } };

export const Unlimited: Story = { args: { max: 0 } };
