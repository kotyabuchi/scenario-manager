import { PageHeader } from './PageHeader';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Blocks/PageHeader',
  component: PageHeader,
  tags: ['autodocs'],
  args: {
    backHref: '/sessions',
    title: 'セッションの編集',
  },
} satisfies Meta<typeof PageHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = { name: '既定' };

export const WithBackLabel: Story = {
  name: '戻るラベルつき',
  args: {
    backLabel: '深海卓 第2回',
    title: '日程を確定する',
  },
};

export const WithBackLabelAndDescription: Story = {
  name: '戻るラベルと説明つき',
  args: {
    backLabel: '深海卓 第2回',
    title: 'スケジュールの提出',
    description: '参加できる時間を出すと、GMが日程を決めやすくなります',
  },
};
