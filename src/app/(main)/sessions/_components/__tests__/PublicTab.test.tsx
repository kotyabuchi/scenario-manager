// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { createPublicSession } from '../../__mocks__/sessionMocks';
import {
  buildApiQueryString,
  buildPublicListUrl,
  markSessionListsDirty,
  sessionListKeys,
} from '../../listQueries';
import { DEFAULT_PUBLIC_PHASES } from '../../searchParams';
import { PublicTab } from '../PublicTab/PublicTab';

import {
  createQueryTestWrapper,
  createTestQueryClient,
} from '@/__tests__/helpers/queryClient';
import { TwoPaneStateContext } from '@/components/blocks/TwoPaneLayout';
import { getQueryClient } from '@/lib/queryClient';
import { SEARCH_QUERY_TOO_LONG_MESSAGE } from '@/lib/searchQueryLength';

import type { UrlUpdateEvent } from 'nuqs/adapters/testing';
import type { PublicSearchResult } from '../../interface';

vi.mock('@/lib/queryClient', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/queryClient')>()),
  getQueryClient: vi.fn(),
}));

afterEach(() => {
  cleanup();
});

const result = (sessionName: string): PublicSearchResult => ({
  sessions: [createPublicSession({ sessionName })],
  totalCount: 1,
});

const setup = () => {
  const queryClient = createTestQueryClient();
  vi.mocked(getQueryClient).mockReturnValue(queryClient);
  const onUrlUpdate = vi.fn<(event: UrlUpdateEvent) => void>();
  const fetcher = vi.fn<typeof fetch>();
  const user = userEvent.setup();

  queryClient.setQueryData(
    sessionListKeys.public(
      null,
      buildApiQueryString(
        { systems: [], phases: DEFAULT_PUBLIC_PHASES },
        'date_asc',
      ),
    ),
    { pages: [result('最初の募集')], pageParams: [0] },
  );
  render(<PublicTab systems={[]} fetcher={fetcher} />, {
    wrapper: createQueryTestWrapper({ queryClient, onUrlUpdate }),
  });

  const search = async (keyword: string) => {
    const input = screen.getByRole('searchbox', { name: 'シナリオ名' });
    await user.clear(input);
    await user.type(input, keyword);
    await user.click(screen.getByRole('button', { name: 'この条件で検索' }));
  };
  return { fetcher, onUrlUpdate, queryClient, search, user };
};

// Ark UI の検索パネルを jsdom で描画して操作するため、並列実行の負荷で既定の 5 秒を超えることがある。
describe('PublicTab', { timeout: 15_000 }, () => {
  it('初期結果がない場合に URL の条件で最初のページを1回だけ取得する', async () => {
    const queryClient = createTestQueryClient();
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json(result('港町の募集')));

    render(<PublicTab systems={[]} fetcher={fetcher} />, {
      wrapper: createQueryTestWrapper({
        queryClient,
        searchParams: '?q=港町&publicSort=created_desc',
      }),
    });

    expect(await screen.findByText('港町の募集')).toBeVisible();
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher.mock.calls[0]?.[0]).toBe(
      buildPublicListUrl(
        buildApiQueryString(
          { systems: [], phases: DEFAULT_PUBLIC_PHASES, q: '港町' },
          'created_desc',
        ),
        0,
      ),
    );
  });

  it('最初の取得中は空状態を表示せず、0件と分かってから表示する', async () => {
    const queryClient = createTestQueryClient();
    const request = Promise.withResolvers<Response>();
    const fetcher = vi.fn<typeof fetch>(() => request.promise);

    render(<PublicTab systems={[]} fetcher={fetcher} />, {
      wrapper: createQueryTestWrapper({ queryClient }),
    });

    const emptyMessage = '公開中のセッションはまだありません';
    expect(screen.getByRole('status')).toHaveTextContent('読み込み中');
    expect(screen.queryByText(emptyMessage)).not.toBeInTheDocument();

    await act(async () =>
      request.resolve(Response.json({ sessions: [], totalCount: 0 })),
    );
    expect(await screen.findByText(emptyMessage)).toBeVisible();
    expect(screen.queryByText('読み込み中')).not.toBeInTheDocument();
  });

  it('詳細ルートで一覧が非表示の間は取得せず、表示されると取得する', async () => {
    const queryClient = createTestQueryClient();
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json(result('港町の募集')));
    const view = (isListVisible: boolean) => (
      <TwoPaneStateContext.Provider
        value={{ isDetailOpen: true, isListVisible, openedInApp: false }}
      >
        <PublicTab systems={[]} fetcher={fetcher} />
      </TwoPaneStateContext.Provider>
    );

    const { rerender } = render(view(false), {
      wrapper: createQueryTestWrapper({ queryClient }),
    });
    expect(fetcher).not.toHaveBeenCalled();

    rerender(view(true));
    expect(await screen.findByText('港町の募集')).toBeVisible();
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('上限を超えるキーワードでは取得せず、URLと結果を保つ', async () => {
    const { fetcher, onUrlUpdate, search, user } = setup();
    const keyword = 'あ'.repeat(900);
    const input = screen.getByRole('searchbox', { name: 'シナリオ名' });
    const filterToggle = screen.getByRole('button', { name: '詳細フィルター' });
    await user.click(filterToggle);
    fireEvent.change(input, { target: { value: keyword } });
    await user.click(screen.getByRole('button', { name: 'この条件で検索' }));

    const firstAlert = await screen.findByRole('alert');
    expect(firstAlert).toHaveTextContent(SEARCH_QUERY_TOO_LONG_MESSAGE);
    expect(input).toHaveValue(keyword);
    expect(filterToggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('最初の募集')).toBeVisible();
    expect(screen.getByRole('link', { name: /最初の募集/ })).toHaveAttribute(
      'href',
      `/recruitments/${createPublicSession().gameSessionId}`,
    );

    await user.click(screen.getByRole('button', { name: 'この条件で検索' }));
    await waitFor(() => expect(firstAlert).not.toBeInTheDocument());
    expect(screen.getByRole('alert')).toHaveTextContent(
      SEARCH_QUERY_TOO_LONG_MESSAGE,
    );
    expect(fetcher).not.toHaveBeenCalled();
    expect(onUrlUpdate).not.toHaveBeenCalled();

    fetcher.mockResolvedValueOnce(Response.json(result('港町の募集')));
    await search('港町');

    expect(await screen.findByText('港町の募集')).toBeVisible();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    await waitFor(() => expect(onUrlUpdate).toHaveBeenCalledTimes(1));
  });

  it('検索の確定で先に取得を1回だけ始め、shallow で URL に書く', async () => {
    const { fetcher, onUrlUpdate, queryClient, search } = setup();
    const request = Promise.withResolvers<Response>();
    const queryKey = sessionListKeys.public(
      null,
      buildApiQueryString(
        { systems: [], phases: DEFAULT_PUBLIC_PHASES, q: '港町' },
        'date_asc',
      ),
    );
    const pendingQuery = () => queryClient.getQueryCache().find({ queryKey });
    let observersAtFetchStart: number | undefined;
    fetcher.mockImplementationOnce(() => {
      observersAtFetchStart = pendingQuery()?.getObserversCount();
      return request.promise;
    });

    await search('港町');

    await waitFor(() => expect(pendingQuery()?.getObserversCount()).toBe(1));
    await waitFor(() => expect(onUrlUpdate).toHaveBeenCalledTimes(1));
    const update = onUrlUpdate.mock.lastCall?.[0];
    expect(update?.searchParams.get('q')).toBe('港町');
    expect(update?.options.shallow).toBe(true);
    expect(observersAtFetchStart).toBe(0);
    expect(pendingQuery()?.state.fetchStatus).toBe('fetching');
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(screen.getByText('最初の募集')).toBeVisible();
    expect(screen.getByText('読み込み中')).toBeVisible();

    await act(async () => request.resolve(Response.json(result('港町の募集'))));
    expect(await screen.findByText('港町の募集')).toBeVisible();
    const link = screen.getByRole('link', { name: /港町の募集/ });
    const href = link.getAttribute('href');
    const detailUrl = new URL(href ?? '', 'https://example.test');
    expect(detailUrl.pathname).toBe(
      `/recruitments/${createPublicSession().gameSessionId}`,
    );
    expect(detailUrl.searchParams.get('q')).toBe('港町');
    expect(detailUrl.searchParams.has('returnTo')).toBe(false);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('取得済みの検索条件に戻すと再取得しない', async () => {
    const { fetcher, onUrlUpdate, search } = setup();
    fetcher
      .mockResolvedValueOnce(Response.json(result('港町の募集')))
      .mockResolvedValueOnce(Response.json(result('森の募集')));

    await search('港町');
    expect(await screen.findByText('港町の募集')).toBeVisible();
    await waitFor(() => expect(onUrlUpdate).toHaveBeenCalledTimes(1));

    await search('森');
    expect(await screen.findByText('森の募集')).toBeVisible();
    await waitFor(() => expect(onUrlUpdate).toHaveBeenCalledTimes(2));

    await search('港町');
    expect(await screen.findByText('港町の募集')).toBeVisible();
    await waitFor(() => expect(onUrlUpdate).toHaveBeenCalledTimes(3));
    expect(onUrlUpdate.mock.lastCall?.[0].searchParams.get('q')).toBe('港町');
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it('markSessionListsDirty を呼ぶと表示中の募集を再取得する', async () => {
    const { fetcher } = setup();
    fetcher.mockResolvedValueOnce(Response.json(result('更新後の募集')));
    expect(screen.getByText('最初の募集')).toBeVisible();
    expect(fetcher).not.toHaveBeenCalled();

    await act(async () => markSessionListsDirty());

    expect(await screen.findByText('更新後の募集')).toBeVisible();
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});
