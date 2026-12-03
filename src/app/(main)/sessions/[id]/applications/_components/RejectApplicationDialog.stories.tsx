import { fn } from '@storybook/test';

import { RejectApplicationDialog } from './RejectApplicationDialog';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Sessions/参加申請管理/Components/RejectApplicationDialog',
  component: RejectApplicationDialog,
  args: {
    open: true,
    applicantName: 'あかね',
    onOpenChange: fn(),
    onConfirm: fn(),
  },
} satisfies Meta<typeof RejectApplicationDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LongName: Story = {
  name: 'LongName（長い名前）',
  args: {
    applicantName: 'とても長いニックネームを付けた申請者のなまえ',
  },
};
