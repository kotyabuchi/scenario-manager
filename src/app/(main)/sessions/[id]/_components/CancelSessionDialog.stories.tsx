import { fn } from '@storybook/test';

import { CancelSessionDialog } from './CancelSessionDialog';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Sessions/詳細/Components/CancelSessionDialog',
  component: CancelSessionDialog,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
  },
  args: {
    onOpenChange: fn(),
  },
} satisfies Meta<typeof CancelSessionDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * デフォルト表示。対象セッションと注意文、取り消し理由（任意）フォーム。
 */
export const Default: Story = {
  name: '既定',
  args: {
    sessionId: '01HSESSION0000000000000001',
    sessionName: '週末CoC7版セッション',
    open: true,
  },
};
