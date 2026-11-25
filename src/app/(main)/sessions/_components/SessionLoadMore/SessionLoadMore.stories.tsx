import { SessionLoadMore } from './SessionLoadMore';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Sessions/一覧/Components/SessionLoadMore',
  component: SessionLoadMore,
  args: { onClick: () => {} },
} satisfies Meta<typeof SessionLoadMore>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Loading: Story = { args: { isLoading: true } };
export const Disabled: Story = { args: { disabled: true } };
