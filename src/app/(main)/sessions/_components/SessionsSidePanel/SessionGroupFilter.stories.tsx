import { NuqsTestingAdapter } from 'nuqs/adapters/testing';

import { SessionGroupFilter } from './SessionGroupFilter';

import type { Meta, StoryObj } from '@storybook/nextjs-vite';

const meta = {
  title: 'Pages/Sessions/一覧/Components/SessionGroupFilter',
  component: SessionGroupFilter,
  decorators: [
    (Story) => (
      <NuqsTestingAdapter hasMemory>
        <Story />
      </NuqsTestingAdapter>
    ),
  ],
} satisfies Meta<typeof SessionGroupFilter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithCounts: Story = {
  args: {
    counts: { all: 6, scheduled: 3, adjusting: 2, recruiting: 1 },
  },
};
