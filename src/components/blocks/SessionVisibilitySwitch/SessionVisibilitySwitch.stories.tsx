import { fn } from '@storybook/test';

import { SessionVisibilitySwitch } from './SessionVisibilitySwitch';

import { SessionVisibilities } from '@/db/enum';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/SessionVisibilitySwitch',
  component: SessionVisibilitySwitch,
  args: {
    value: SessionVisibilities.PUBLIC.value,
    onChange: fn(),
  },
} satisfies Meta<typeof SessionVisibilitySwitch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Public: Story = {};

export const FollowersOnly: Story = {
  args: { value: SessionVisibilities.FOLLOWERS_ONLY.value },
};

export const Setting: Story = {
  args: {
    appearance: 'setting',
    description: 'オンにすると、フォロワーだけが募集を見られます',
  },
};
