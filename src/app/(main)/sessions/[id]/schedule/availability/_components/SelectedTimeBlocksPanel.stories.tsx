import { useState } from 'react';
import { expect, fn, within } from '@storybook/test';

import { SelectedTimeBlocksPanel } from './SelectedTimeBlocksPanel';

import type { Meta, StoryObj } from '@storybook/react';
import type { AvailabilityTimeBlockInput } from '../interface';

const sampleTimeBlocks: AvailabilityTimeBlockInput[] = [
  {
    startAt: '2026-03-15T13:00:00.000Z',
    endAt: '2026-03-15T16:00:00.000Z',
  },
  {
    startAt: '2026-03-16T18:00:00.000Z',
    endAt: '2026-03-16T22:00:00.000Z',
  },
  {
    startAt: '2026-03-22T10:00:00.000Z',
    endAt: '2026-03-22T13:00:00.000Z',
  },
];

const meta = {
  title: 'Pages/Sessions/日程調整/Components/SelectedTimeBlocksPanel',
  component: SelectedTimeBlocksPanel,
  tags: ['autodocs'],
  args: {
    minPlaytimeMinutes: 360,
    onRemoveTimeBlock: fn(),
  },
} satisfies Meta<typeof SelectedTimeBlocksPanel>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: 'Default（複数タイムブロック選択済み）',
  args: {
    timeBlocks: sampleTimeBlocks,
  },
};

export const Submit: Story = {
  name: 'あなたのスケジュール',
  args: {
    variant: 'submit',
    timeBlocks: sampleTimeBlocks,
  },
  render: function Render(args) {
    const [timeBlocks, setTimeBlocks] = useState(args.timeBlocks);
    return (
      <SelectedTimeBlocksPanel
        {...args}
        timeBlocks={timeBlocks}
        onRemoveTimeBlock={(index) => {
          args.onRemoveTimeBlock?.(index);
          setTimeBlocks((blocks) =>
            blocks.filter((_, currentIndex) => currentIndex !== index),
          );
        }}
      />
    );
  },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('heading', {
        name: /^あなたのスケジュール \d+件$/,
        level: 2,
      }),
    ).toBeVisible();
  },
};

export const Empty: Story = {
  name: 'Empty（タイムブロックなし）',
  args: {
    timeBlocks: [],
  },
};
