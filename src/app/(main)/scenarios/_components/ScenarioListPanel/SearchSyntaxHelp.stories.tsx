import { userEvent, within } from '@storybook/test';

import { SearchSyntaxHelp } from './SearchSyntaxHelp';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Scenarios/一覧/Components/SearchSyntaxHelp',
  component: SearchSyntaxHelp,
  args: { id: 'search-syntax-help' },
} satisfies Meta<typeof SearchSyntaxHelp>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 検索欄の下に置く入口だけの状態 */
export const Default: Story = {};

/** 入口を押してヘルプを開いた状態 */
export const Opened: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: '検索の書き方' }));
  },
};
