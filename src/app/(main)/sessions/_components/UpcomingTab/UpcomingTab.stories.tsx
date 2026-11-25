import { userEvent, within } from '@storybook/test';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';

import { createMySession } from '../../__mocks__/sessionMocks';
import { UpcomingTab } from './UpcomingTab';

import type { Meta, StoryObj } from '@storybook/react';

const scheduled = {
  sessions: [createMySession({ scheduleDate: '2026-11-01T20:00:00' })],
  totalCount: 2,
};
const empty = { sessions: [], totalCount: 0 };
const meta = {
  title: 'Pages/Sessions/一覧/Components/UpcomingTab',
  component: UpcomingTab,
  decorators: [
    (Story) => (
      <NuqsTestingAdapter hasMemory>
        <Story />
      </NuqsTestingAdapter>
    ),
  ],
  args: {
    initialResult: scheduled,
    initialScheduledResult: scheduled,
    initialUnscheduledResult: empty,
    viewerId: 'story',
    fetcher: async () => new Response(JSON.stringify(empty), { status: 200 }),
  },
} satisfies Meta<typeof UpcomingTab>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Empty: Story = {
  args: { initialResult: empty, initialScheduledResult: empty },
};
export const Loading: Story = {
  args: { fetcher: () => new Promise<Response>(() => {}) },
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole('button', { name: /もっと見る/ }),
    );
  },
};
export const Failed: Story = {
  args: { fetcher: async () => new Response(null, { status: 500 }) },
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole('button', { name: /もっと見る/ }),
    );
  },
};
