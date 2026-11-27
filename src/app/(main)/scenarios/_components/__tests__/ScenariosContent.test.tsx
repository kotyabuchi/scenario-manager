// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsAdapter } from 'nuqs/adapters/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { scenarioListKeys } from '../../listQuery';
import { DEFAULT_FILTER } from '../../searchParams';
import { createScenario, systems, tags } from '../ScenarioListPanel/fixtures';
import { ScenarioListSessionContext } from '../ScenarioListSession';
import { ScenariosContent } from '../ScenariosContent';

import {
  createQueryTestWrapper,
  createTestQueryClient,
} from '@/__tests__/helpers/queryClient';

import type { UrlUpdateEvent } from 'nuqs/adapters/testing';
import type { SearchResult } from '../../interface';

vi.mock('next/navigation', () => ({ usePathname: () => '/scenarios' }));
vi.mock('@/context', () => ({ useAuth: () => ({ user: null }) }));

const result = (name: string, totalCount = 1): SearchResult => ({
  scenarios: [createScenario({ scenarioId: name, name })],
  totalCount,
  categoryCounts: { all: totalCount, fav: null, played: null, unplayed: null },
});

const originalScrollTo = Element.prototype.scrollTo;

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    vi.fn(() => ({
      observe: vi.fn(),
      unobserve: vi.fn(),
      disconnect: vi.fn(),
    })),
  );
  vi.stubGlobal(
    'matchMedia',
    vi.fn((media: string) => ({
      media,
      matches: false,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
  Element.prototype.scrollTo = vi.fn();
});

afterEach(() => {
  cleanup();
  Element.prototype.scrollTo = originalScrollTo;
  vi.unstubAllGlobals();
});

const setup = (fetcher = vi.fn<typeof fetch>(), withBrowserHistory = false) => {
  vi.stubGlobal('fetch', fetcher);
  const queryClient = createTestQueryClient();
  const onUrlUpdate = vi.fn<(event: UrlUpdateEvent) => void>();
  const wrapper = createQueryTestWrapper({ queryClient, onUrlUpdate });
  const listSession = {
    openedScenarioId: null,
    scrollTop: 0,
    listScrollElement: null,
  };
  const content = (
    <ScenarioListSessionContext.Provider value={listSession}>
      <ScenariosContent
        systems={systems}
        tags={tags}
        initialQuery={{
          key: scenarioListKeys.list(null, DEFAULT_FILTER, 'newest'),
          result: result('初期表示', 2),
          updatedAt: Date.now(),
        }}
      />
    </ScenarioListSessionContext.Provider>
  );
  render(withBrowserHistory ? <NuqsAdapter>{content}</NuqsAdapter> : content, {
    wrapper,
  });

  return {
    fetcher,
    onUrlUpdate,
    queryClient,
    user: userEvent.setup(),
  };
};

const searchBox = () =>
  screen.getByRole('combobox', { name: 'フリーワード検索' });

describe('ScenariosContent', () => {
  it('キーワードは Enter で確定すると1回だけ取得し、shallow で URL に書く', async () => {
    const { fetcher, onUrlUpdate, user } = setup();
    fetcher.mockResolvedValueOnce(Response.json(result('港町の結果')));

    await user.type(searchBox(), '港町');
    expect(fetcher).not.toHaveBeenCalled();
    expect(onUrlUpdate).not.toHaveBeenCalled();

    await user.keyboard('{Enter}');

    await screen.findByText('港町の結果');
    await waitFor(() => expect(onUrlUpdate).toHaveBeenCalledTimes(1));
    expect(onUrlUpdate.mock.calls[0]?.[0].searchParams.get('q')).toBe('港町');
    expect(onUrlUpdate.mock.calls[0]?.[0].options.shallow).toBe(true);
    expect(fetcher).toHaveBeenCalledExactlyOnceWith(
      '/api/scenarios/search?q=%E6%B8%AF%E7%94%BA&limit=20&offset=0',
      { signal: expect.any(AbortSignal) },
    );
  });

  it('確定で始めた取得中に URL が同じキーになっても再取得しない', async () => {
    const { fetcher, onUrlUpdate, queryClient, user } = setup();
    const request = Promise.withResolvers<Response>();
    const queryKey = scenarioListKeys.list(
      null,
      { ...DEFAULT_FILTER, q: '港町' },
      'newest',
    );
    const query = () => queryClient.getQueryCache().find({ queryKey });
    let observersAtFetchStart: number | undefined;
    fetcher.mockImplementationOnce(() => {
      observersAtFetchStart = query()?.getObserversCount();
      return request.promise;
    });

    await user.type(searchBox(), '港町{Enter}');

    await waitFor(() => expect(query()?.getObserversCount()).toBe(1));
    await waitFor(() => expect(onUrlUpdate).toHaveBeenCalledTimes(1));
    expect(onUrlUpdate.mock.calls[0]?.[0].searchParams.get('q')).toBe('港町');
    expect(observersAtFetchStart).toBe(0);
    expect(query()?.state.fetchStatus).toBe('fetching');
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(screen.getByText('初期表示')).toBeVisible();
    expect(screen.getByText('検索中')).toBeVisible();

    await act(async () => request.resolve(Response.json(result('港町の結果'))));
    await screen.findByText('港町の結果');
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('URL の条件変更で1回だけ取得し、取得済みの条件に戻すとキャッシュを使う', async ({
    onTestFinished,
  }) => {
    const originalUrl = window.location.href;
    onTestFinished(() => {
      window.history.replaceState(window.history.state, '', originalUrl);
    });
    // 履歴移動と同じ順序で URL を変えてから nuqs に通知する。
    const replaceUrl = (search: string) => {
      act(() => {
        window.history.replaceState(window.history.state, '', search);
        window.dispatchEvent(new PopStateEvent('popstate'));
      });
    };
    replaceUrl('?q=港町');
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json(result('港町の結果')))
      .mockResolvedValueOnce(Response.json(result('森の結果')));
    const { queryClient } = setup(fetcher, true);
    const prefetch = vi.spyOn(queryClient, 'prefetchInfiniteQuery');

    await screen.findByText('港町の結果');
    expect(fetcher).toHaveBeenCalledTimes(1);

    replaceUrl('?q=森');

    await screen.findByText('森の結果');
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(fetcher).toHaveBeenLastCalledWith(
      '/api/scenarios/search?q=%E6%A3%AE&limit=20&offset=0',
      { signal: expect.any(AbortSignal) },
    );

    replaceUrl('?q=港町');

    await screen.findByText('港町の結果');
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(prefetch).not.toHaveBeenCalled();
  });

  it('並び替えも取得を1回だけ始め、shallow で URL に書く', async () => {
    const { fetcher, onUrlUpdate, queryClient, user } = setup();
    const prefetch = vi.spyOn(queryClient, 'prefetchInfiniteQuery');
    fetcher.mockResolvedValueOnce(Response.json(result('古い順の結果')));

    await user.click(screen.getByRole('combobox', { name: '並び替え' }));
    await user.click(await screen.findByRole('option', { name: '古い順' }));

    await screen.findByText('古い順の結果');
    await waitFor(() => expect(onUrlUpdate).toHaveBeenCalledTimes(1));
    const update = onUrlUpdate.mock.calls[0]?.[0];
    expect(update?.searchParams.get('sort')).toBe('oldest');
    expect(update?.options.shallow).toBe(true);
    expect(prefetch).toHaveBeenCalledTimes(1);
    expect(fetcher).toHaveBeenCalledExactlyOnceWith(
      '/api/scenarios/search?sort=oldest&limit=20&offset=0',
      { signal: expect.any(AbortSignal) },
    );
  });

  it('追加取得に失敗しても先頭ページを表示し、同じ追加ページを再試行する', async () => {
    const { fetcher, user } = setup();
    fetcher
      .mockResolvedValueOnce(new Response(null, { status: 500 }))
      .mockResolvedValueOnce(Response.json(result('追加表示', 2)));

    await user.click(screen.getByRole('button', { name: 'もっと見る' }));
    const retry = await screen.findByRole('button', { name: '再試行' });
    expect(screen.getByText('初期表示')).toBeVisible();

    await user.click(retry);
    await screen.findByText('追加表示');
    expect(screen.getByText('初期表示')).toBeVisible();
    expect(fetcher.mock.calls.map(([url]) => url)).toEqual([
      '/api/scenarios/search?limit=20&offset=20',
      '/api/scenarios/search?limit=20&offset=20',
    ]);
  });
});
