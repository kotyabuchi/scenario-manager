import { fn } from '@storybook/test';

import { FilterOptionCheckbox } from './FilterOptionCheckbox';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/FilterPanel/FilterOptionCheckbox',
  component: FilterOptionCheckbox,
  args: { name: 'グロ', state: 'none', onChange: fn() },
} satisfies Meta<typeof FilterOptionCheckbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Unspecified: Story = {};
export const Included: Story = { args: { state: 'include' } };
export const Excluded: Story = { args: { state: 'exclude' } };
