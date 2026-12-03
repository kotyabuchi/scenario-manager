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

export const Default: Story = { name: '既定' };

export const WithCounts: Story = {
  name: '件数つき',
  args: {
    counts: { all: 6, scheduled: 3, adjusting: 2, recruiting: 1 },
  },
};
