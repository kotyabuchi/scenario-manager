'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { useSessionListSession } from './SessionListSession';

import type { SearchResult } from '../interface';

type ResultState<T> = {
  viewer: string;
  key: string;
  result: SearchResult<T>;
  pages: number;
  loadedVersion: number;
};

/** 条件ごとの取得済みページと取得失敗を管理する。 */
export const useSessionResults = <T>(
  viewer: string,
  key: string,
  endpoint: string,
  initialResult: SearchResult<T>,
  fetcher: typeof fetch = fetch,
) => {
  const session = useSessionListSession();
  const initialKey = useRef(key);
  const request = useRef(0);
  const loadingRef = useRef(false);
  const failedOperation = useRef<{ pages: number; append: boolean } | null>(
    null,
  );
  const [state, setState] = useState<ResultState<T>>(() => {
    const snapshot = session?.read(viewer, key);
    return snapshot
      ? (snapshot.value as ResultState<T>)
      : {
          viewer,
          key,
          result: initialResult,
          pages: 1,
          loadedVersion: session?.version ?? 0,
        };
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;
  const sessionRef = useRef(session);
  sessionRef.current = session;

  const fetchPages = useCallback(
    async (pages: number, append = false) => {
      const requestId = ++request.current;
      const loadedVersion = sessionRef.current?.version ?? 0;
      loadingRef.current = true;
      setIsLoading(true);
      setError(null);
      try {
        const startPage = append ? pages - 1 : 0;
        const results: T[] = [];
        let totalCount = 0;
        for (let page = startPage; page < pages; page++) {
          const separator = endpoint.includes('?') ? '&' : '?';
          const response = await fetcher(
            `${endpoint}${separator}limit=20&offset=${page * 20}`,
            { cache: 'no-store' },
          );
          if (!response.ok) throw new Error('一覧を取得できませんでした');
          const data = (await response.json()) as SearchResult<T>;
          results.push(...data.sessions);
          totalCount = data.totalCount;
        }
        if (request.current !== requestId) return;
        failedOperation.current = null;
        setState((previous) => ({
          viewer,
          key,
          result: {
            sessions: append
              ? [...previous.result.sessions, ...results]
              : results,
            totalCount,
          },
          pages,
          loadedVersion,
        }));
      } catch {
        if (request.current === requestId) {
          failedOperation.current = { pages, append };
          setError('一覧を取得できませんでした。もう一度お試しください。');
        }
      } finally {
        if (request.current === requestId) {
          loadingRef.current = false;
          setIsLoading(false);
        }
      }
    },
    [endpoint, viewer, key, fetcher],
  );

  useEffect(() => {
    failedOperation.current = null;
    setError(null);
    const snapshot = sessionRef.current?.read(viewer, key);
    if (snapshot) {
      loadingRef.current = false;
      setIsLoading(false);
      const cached = snapshot.value as ResultState<T>;
      setState(cached);
      if (cached.loadedVersion !== (sessionRef.current?.version ?? 0))
        void fetchPages(cached.pages);
    } else if (
      initialKey.current !== key ||
      stateRef.current.viewer !== viewer
    ) {
      void fetchPages(1);
    }
    initialKey.current = key;
    return () => {
      request.current++;
    };
  }, [key, viewer, fetchPages]);

  useEffect(() => {
    if (state.viewer === viewer && state.key === key)
      sessionRef.current?.write(viewer, key, state);
  }, [viewer, key, state]);
  const fetchPagesRef = useRef(fetchPages);
  fetchPagesRef.current = fetchPages;
  useEffect(() => {
    if (stateRef.current.loadedVersion !== (session?.version ?? 0))
      void fetchPagesRef.current(stateRef.current.pages);
  }, [session?.version]);

  const loadMore = useCallback(() => {
    if (
      !loadingRef.current &&
      state.result.sessions.length < state.result.totalCount
    )
      void fetchPages(state.pages + 1, true);
  }, [fetchPages, state.pages, state.result]);
  const retry = useCallback(() => {
    const operation = failedOperation.current ?? {
      pages: state.pages,
      append: false,
    };
    void fetchPages(operation.pages, operation.append);
  }, [fetchPages, state.pages]);
  return {
    result:
      state.viewer === viewer && state.key === key
        ? state.result
        : { sessions: [], totalCount: 0 },
    isLoading,
    error,
    loadMore,
    retry,
  };
};
