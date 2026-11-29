import { fn } from '@storybook/test';

import { AvailabilityTimeBlockEditor } from './AvailabilityTimeBlockEditor';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title:
    'Pages/Sessions/スケジュールの提出/Components/AvailabilityTimeBlockEditor',
  component: AvailabilityTimeBlockEditor,
  args: {
    variant: 'submit',
    selectedDate: new Date(2026, 11, 13, 19),
    onAddTimeBlock: fn(() => ({ ok: true as const })),
  },
} satisfies Meta<typeof AvailabilityTimeBlockEditor>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = { name: '既定' };

export const Disabled: Story = { name: '保存中', args: { disabled: true } };
