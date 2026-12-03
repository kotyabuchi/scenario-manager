import { fn } from 'storybook/test';

import { ProfileFormFooter } from './ProfileFormFooter';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Profile/設定/Components/ProfileFormFooter',
  component: ProfileFormFooter,
  args: {
    status: { tone: 'neutral', message: '変更はありません' },
    isSaveBlocked: true,
    isResetBlocked: true,
    onReset: fn(),
  },
} satisfies Meta<typeof ProfileFormFooter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Unsaved: Story = {
  args: {
    status: { tone: 'dirty', message: '未保存の変更があります' },
    isSaveBlocked: false,
    isResetBlocked: false,
  },
};

export const Invalid: Story = {
  args: {
    status: { tone: 'error', message: '入力内容を直すと更新できます' },
    isResetBlocked: false,
  },
};
