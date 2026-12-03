import { fn } from '@storybook/test';

import { CancelApplicationDialog } from './CancelApplicationDialog';

import { ok } from '@/types/result';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Sessions/詳細/Components/CancelApplicationDialog',
  component: CancelApplicationDialog,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
  },
  args: {
    onCancel: fn(async () => ok(undefined)),
    onOpenChange: fn(),
  },
} satisfies Meta<typeof CancelApplicationDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * デフォルト表示。確認メッセージ + 取り消しボタン。
 */
export const Default: Story = {
  name: '既定',
  args: {
    sessionId: '01HSESSION0000000000000001',
    open: true,
  },
};
