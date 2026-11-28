import { expect, userEvent, within } from '@storybook/test';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';

import {
  createPublicSession,
  createScenarioSystem,
} from '../../__mocks__/sessionMocks';
import { PublicTab } from './PublicTab';

import { SEARCH_QUERY_TOO_LONG_MESSAGE } from '@/lib/searchQueryLength';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Recruitments/一覧/Components/PublicTab',
  component: PublicTab,
  decorators: [
    (Story) => (
      <NuqsTestingAdapter hasMemory>
        <Story />
      </NuqsTestingAdapter>
    ),
  ],
  args: {
    systems: [createScenarioSystem()],
    initialResult: { sessions: [createPublicSession()], totalCount: 2 },
    initialParams: {
      systems: [],
      phases: ['RECRUITING', 'PREPARATION'],
      dateFrom: '',
      dateTo: '',
      q: '',
    },
    fetcher: async () =>
      new Response(JSON.stringify({ sessions: [], totalCount: 1 }), {
        status: 200,
      }),
  },
} satisfies Meta<typeof PublicTab>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};

export const QueryTooLong: Story = {
  name: '検索条件が多すぎる',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('searchbox', { name: 'シナリオ名' }),
    );
    await userEvent.paste('あ'.repeat(900));
    await userEvent.click(
      canvas.getByRole('button', { name: 'この条件で検索' }),
    );
    await expect(await canvas.findByRole('alert')).toHaveTextContent(
      SEARCH_QUERY_TOO_LONG_MESSAGE,
    );
  },
};
export const Empty: Story = {
  args: { initialResult: { sessions: [], totalCount: 0 } },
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
