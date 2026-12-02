// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  createMySession,
  createScenarioSystem,
} from '../../__mocks__/sessionMocks';
import { HistoryTab } from '../HistoryTab';

import {
  createQueryTestWrapper,
  createTestQueryClient,
} from '@/__tests__/helpers/queryClient';
import { TwoPaneStateContext } from '@/components/blocks/TwoPaneLayout';

const result = {
  sessions: [
    createMySession({
      sessionName: '港町のセッション',
      sessionPhase: 'COMPLETED',
    }),
  ],
  totalCount: 1,
};

afterEach(() => {
  cleanup();
});

describe('HistoryTab', { timeout: 15_000 }, () => {
  it('初期結果がない場合に URL の条件で最初のページを1回だけ取得する', async () => {
    const queryClient = createTestQueryClient();
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json(result));
    const systems = [createScenarioSystem({ systemId: 'coc7' })];

    render(
      <HistoryTab viewerId="viewer" systems={systems} fetcher={fetcher} />,
      {
        wrapper: createQueryTestWrapper({
          queryClient,
          searchParams:
            '?roles=keeper,invalid&statuses=completed,invalid&historySystems=coc7&historySort=date_asc',
        }),
      },
    );

    expect(await screen.findByText('港町のセッション')).toBeVisible();
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher.mock.calls[0]?.[0]).toBe(
      '/api/sessions/history?sort=date_asc&roles=keeper&statuses=completed&systems=coc7&limit=20&offset=0',
    );
  });

  it('最初の取得中は空状態を表示せず、0件と分かってから表示する', async () => {
    const queryClient = createTestQueryClient();
    const request = Promise.withResolvers<Response>();
    const fetcher = vi.fn<typeof fetch>(() => request.promise);

    render(<HistoryTab viewerId="viewer" systems={[]} fetcher={fetcher} />, {
      wrapper: createQueryTestWrapper({ queryClient }),
    });

    const emptyMessage = '参加履歴はまだありません';
    expect(
      screen.getByRole('status', { name: '履歴を読み込み中' }),
    ).toBeVisible();
    expect(screen.queryByText(emptyMessage)).not.toBeInTheDocument();

    await act(async () =>
      request.resolve(Response.json({ sessions: [], totalCount: 0 })),
    );
    expect(await screen.findByText(emptyMessage)).toBeVisible();
    expect(
      screen.queryByRole('status', { name: '履歴を読み込み中' }),
    ).not.toBeInTheDocument();
  });

  it('詳細ルートで一覧が非表示の間は取得せず、表示されると取得する', async () => {
    const queryClient = createTestQueryClient();
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json(result));
    const view = (isListVisible: boolean) => (
      <TwoPaneStateContext.Provider
        value={{ isDetailOpen: true, isListVisible, openedInApp: false }}
      >
        <HistoryTab viewerId="viewer" systems={[]} fetcher={fetcher} />
      </TwoPaneStateContext.Provider>
    );

    const { rerender } = render(view(false), {
      wrapper: createQueryTestWrapper({ queryClient }),
    });
    expect(fetcher).not.toHaveBeenCalled();

    rerender(view(true));
    expect(await screen.findByText('港町のセッション')).toBeVisible();
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});
