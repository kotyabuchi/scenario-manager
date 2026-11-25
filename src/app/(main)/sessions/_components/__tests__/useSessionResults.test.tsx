// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  markSessionListsDirty,
  SessionListSessionProvider,
} from '../SessionListSession';
import { useSessionResults } from '../useSessionResults';

import type { ReactNode } from 'react';

const wrapper = ({ children }: { children: ReactNode }) => (
  <SessionListSessionProvider>{children}</SessionListSessionProvider>
);
const response = (sessions: string[], totalCount: number) =>
  new Response(JSON.stringify({ sessions, totalCount }), { status: 200 });

afterEach(cleanup);

describe('一覧の取得状態', () => {
  it('初回の二重取得を避け、追加失敗では既存結果とoffsetを保つ', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(response(['b'], 3))
      .mockResolvedValueOnce(new Response(null, { status: 500 }))
      .mockResolvedValueOnce(response(['c'], 3));
    const { result } = renderHook(
      () =>
        useSessionResults(
          'user',
          'key',
          '/api/test',
          { sessions: ['a'], totalCount: 3 },
          fetcher,
        ),
      { wrapper },
    );
    expect(fetcher).not.toHaveBeenCalled();
    act(() => {
      result.current.loadMore();
      result.current.loadMore();
    });
    await waitFor(() =>
      expect(result.current.result.sessions).toEqual(['a', 'b']),
    );
    expect(fetcher).toHaveBeenCalledTimes(1);
    act(() => result.current.loadMore());
    await waitFor(() => expect(result.current.error).not.toBeNull());
    expect(result.current.result.sessions).toEqual(['a', 'b']);
    expect(String(fetcher.mock.calls[1]?.[0])).toContain('offset=40');
    act(() => result.current.retry());
    await waitFor(() =>
      expect(result.current.result.sessions).toEqual(['a', 'b', 'c']),
    );
    expect(String(fetcher.mock.calls[2]?.[0])).toContain('offset=40');
  });
  it('条件変更後に古い応答を反映しない', async () => {
    let resolveOld: (value: Response) => void = () => {};
    const fetcher = vi.fn<typeof fetch>().mockImplementation((url) =>
      String(url).includes('old')
        ? new Promise<Response>((resolve) => {
            resolveOld = resolve;
          })
        : Promise.resolve(response(['new'], 1)),
    );
    const { result, rerender } = renderHook(
      ({ key }) =>
        useSessionResults(
          'user',
          key,
          `/api/${key}`,
          { sessions: ['initial'], totalCount: 2 },
          fetcher,
        ),
      { wrapper, initialProps: { key: 'old' } },
    );
    act(() => result.current.loadMore());
    rerender({ key: 'new' });
    await waitFor(() =>
      expect(result.current.result.sessions).toEqual(['new']),
    );
    await act(async () => resolveOld(response(['stale'], 2)));
    expect(result.current.result.sessions).toEqual(['new']);
  });
  it('更新通知で再取得しユーザー切替時に旧結果を見せない', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(response(['updated'], 1));
    const { result, rerender } = renderHook(
      ({ viewer }) =>
        useSessionResults(
          viewer,
          'key',
          '/api/test',
          { sessions: ['initial'], totalCount: 1 },
          fetcher,
        ),
      { wrapper, initialProps: { viewer: 'one' } },
    );
    act(() => markSessionListsDirty());
    await waitFor(() =>
      expect(result.current.result.sessions).toEqual(['updated']),
    );
    rerender({ viewer: 'two' });
    expect(result.current.result.sessions).not.toContain('initial');
    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(2));
  });
});

it('条件変更後の再試行は旧条件の追加ページを使わない', async () => {
  const fetcher = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(new Response(null, { status: 500 }))
    .mockResolvedValueOnce(new Response(null, { status: 500 }))
    .mockResolvedValueOnce(response(['new'], 1));
  const { result, rerender } = renderHook(
    ({ key }) =>
      useSessionResults(
        'user',
        key,
        `/api/${key}`,
        { sessions: ['initial'], totalCount: 2 },
        fetcher,
      ),
    { wrapper, initialProps: { key: 'old' } },
  );
  act(() => result.current.loadMore());
  await waitFor(() => expect(result.current.error).not.toBeNull());
  rerender({ key: 'new' });
  await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(2));
  await waitFor(() => expect(result.current.error).not.toBeNull());
  act(() => result.current.retry());
  await waitFor(() => expect(result.current.result.sessions).toEqual(['new']));
  expect(String(fetcher.mock.calls[2]?.[0])).toContain(
    '/api/new?limit=20&offset=0',
  );
});
