import SessionDetailLoading from './loading';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Sessions/詳細/Components/Loading',
  component: SessionDetailLoading,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof SessionDetailLoading>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
