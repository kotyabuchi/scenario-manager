import { expect, within } from '@storybook/test';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';

import {
  createMySession,
  createScenarioSystem,
} from '../../__mocks__/sessionMocks';
import { HistoryTab } from './HistoryTab';

import type { Meta, StoryObj } from '@storybook/react';

const result = {
  sessions: [
    createMySession({
      gameSessionId: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
      sessionPhase: 'COMPLETED',
      scheduleDate: '2026-03-20T14:00:00Z',
    }),
  ],
  totalCount: 1,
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
    viewerId: 'story',
    fetcher: async () => Response.json(result),
  },
} satisfies Meta<typeof HistoryTab>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = { name: '既定' };
export const Empty: Story = {
  name: '空',
  args: { fetcher: async () => Response.json(empty) },
};
export const Loading: Story = {
  name: '読み込み中',
  args: { fetcher: () => new Promise<Response>(() => {}) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('status', { name: '履歴を読み込み中' }),
    ).toBeVisible();
  },
};
export const Failed: Story = {
  name: '取得失敗',
  args: { fetcher: async () => new Response(null, { status: 500 }) },
};
