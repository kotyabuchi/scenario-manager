import { userEvent, within } from '@storybook/test';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';

import {
  createMySession,
  createScenarioSystem,
} from '../../__mocks__/sessionMocks';
import { HistoryTab } from './HistoryTab';

import type { Meta, StoryObj } from '@storybook/react';

const result = {
  sessions: [createMySession({ sessionPhase: 'COMPLETED' })],
  totalCount: 2,
};
const empty = { sessions: [], totalCount: 0 };
const meta = {
  title: 'Pages/Sessions/履歴/Components/HistoryTab',
  component: HistoryTab,
  decorators: [
    (Story) => (
      <NuqsTestingAdapter hasMemory>
        <Story />
      </NuqsTestingAdapter>
    ),
  ],
  args: {
    systems: [createScenarioSystem()],
    initialResult: result,
    initialRoles: [],
    initialStatuses: [],
    initialSystems: [],
    viewerId: 'story',
    fetcher: async () => new Response(JSON.stringify(empty), { status: 200 }),
  },
} satisfies Meta<typeof HistoryTab>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Empty: Story = { args: { initialResult: empty } };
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
