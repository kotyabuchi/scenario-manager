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
    fetcher: async (input) => {
      const { searchParams } = new URL(String(input), 'http://storybook.local');
      const session =
        searchParams.get('offset') === '0'
          ? createPublicSession()
          : createPublicSession({
              gameSessionId: '01ARZ3NDEKTSV4RRFFQ69G5FAW',
              sessionName: '星降る夜の約束',
            });
      return Response.json({ sessions: [session], totalCount: 2 });
    },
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
  args: { fetcher: async () => Response.json({ sessions: [], totalCount: 0 }) },
};
export const Loading: Story = {
  args: { fetcher: () => new Promise<Response>(() => {}) },
};
export const Failed: Story = {
  args: { fetcher: async () => new Response(null, { status: 500 }) },
};
