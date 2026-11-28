// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { createMySession } from '../../__mocks__/sessionMocks';
import { buildUpcomingListUrl } from '../../listQueries';
import { UpcomingTab } from '../UpcomingTab/UpcomingTab';

import {
  createQueryTestWrapper,
  createTestQueryClient,
} from '@/__tests__/helpers/queryClient';
import { TwoPaneStateContext } from '@/components/blocks/TwoPaneLayout';

const scheduledSession = createMySession({
  gameSessionId: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
  sessionName: '開催日が決まった卓',
  scheduleDate: '2026-11-01T20:00:00',
});
const unscheduledSession = createMySession({
  gameSessionId: '01ARZ3NDEKTSV4RRFFQ69G5FAW',
  sessionName: '日程調整中の卓',
});

const fetchUpcoming: typeof fetch = async (input) => {
  const { searchParams } = new URL(String(input), 'http://test.local');
  const session =
    searchParams.get('group') === 'scheduled'
      ? scheduledSession
      : unscheduledSession;
  return Response.json({ sessions: [session], totalCount: 1 });
};

afterEach(() => {
  cleanup();
});

describe('UpcomingTab', () => {
  it('初期結果がない場合に URL の条件で各グループの最初のページを1回だけ取得する', async () => {
    const fetcher = vi.fn(fetchUpcoming);

    render(<UpcomingTab viewerId="viewer" fetcher={fetcher} />, {
      wrapper: createQueryTestWrapper({
        queryClient: createTestQueryClient(),
        searchParams: '?upcomingSort=created_desc',
      }),
    });

    expect(await screen.findByText(scheduledSession.sessionName)).toBeVisible();
    expect(
      await screen.findByText(unscheduledSession.sessionName),
    ).toBeVisible();
    expect(fetcher).toHaveBeenCalledTimes(2);
    const urls = fetcher.mock.calls.map(([url]) => url);
    expect(urls).toContain(
      buildUpcomingListUrl('created_desc', 'scheduled', 0),
    );
    expect(urls).toContain(
      buildUpcomingListUrl('created_desc', 'unscheduled', 0),
    );
  });

  it('最初の取得中は空状態を表示せず、0件と分かってから表示する', async () => {
    const request = Promise.withResolvers<void>();
    const fetcher = vi.fn<typeof fetch>(async () => {
      await request.promise;
      return Response.json({ sessions: [], totalCount: 0 });
    });

    render(<UpcomingTab viewerId="viewer" fetcher={fetcher} />, {
      wrapper: createQueryTestWrapper({ queryClient: createTestQueryClient() }),
    });

    const scheduledEmpty = '参加予定のセッションはありません';
    const unscheduledEmpty = '日程未定のセッションはありません';
    const scheduled = screen.getByRole('region', { name: '参加予定' });
    const unscheduled = screen.getByRole('region', {
      name: '日程調整・募集中',
    });
    expect(within(scheduled).getByRole('status')).toHaveTextContent(
      '読み込み中',
    );
    expect(within(unscheduled).getByRole('status')).toHaveTextContent(
      '読み込み中',
    );
    expect(screen.queryByText(scheduledEmpty)).not.toBeInTheDocument();
    expect(screen.queryByText(unscheduledEmpty)).not.toBeInTheDocument();

    await act(async () => request.resolve());
    expect(await screen.findByText(scheduledEmpty)).toBeVisible();
    expect(await screen.findByText(unscheduledEmpty)).toBeVisible();
    expect(screen.queryByText('読み込み中')).not.toBeInTheDocument();
  });

  it('詳細ルートで一覧が非表示の間は取得せず、表示されると取得する', async () => {
    const fetcher = vi.fn(fetchUpcoming);
    const view = (isListVisible: boolean) => (
      <TwoPaneStateContext.Provider
        value={{ isDetailOpen: true, isListVisible, openedInApp: false }}
      >
        <UpcomingTab viewerId="viewer" fetcher={fetcher} />
      </TwoPaneStateContext.Provider>
    );

    const { rerender } = render(view(false), {
      wrapper: createQueryTestWrapper({ queryClient: createTestQueryClient() }),
    });
    expect(fetcher).not.toHaveBeenCalled();

    rerender(view(true));
    expect(await screen.findByText(scheduledSession.sessionName)).toBeVisible();
    expect(
      await screen.findByText(unscheduledSession.sessionName),
    ).toBeVisible();
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
});
