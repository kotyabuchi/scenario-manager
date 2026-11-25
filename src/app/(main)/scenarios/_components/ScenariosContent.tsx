'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { parseAsString, parseAsStringLiteral, useQueryState } from 'nuqs';
import { isNil } from 'ramda';

import { sortOptions } from '../searchParams';
import { ScenarioListPanel } from './ScenarioListPanel';
import {
  type ScenarioListSnapshot,
  useScenarioListSession,
} from './ScenarioListSession';

import {
  DEFAULT_FILTER,
  useFilterDraft,
  useFilterState,
} from '@/components/blocks/FilterPanel';
import { getAppLogger } from '@/lib/logger';

import type {
  ScenarioSystem,
  SearchResult,
  SortOption,
  Tag,
} from '../interface';
import type { ScenarioCategory } from '../searchParams';

/** 詳細（インターセプト）を開いているときのパス。一覧は並列ルートに残ったまま描画される */
const SCENARIO_DETAIL_PATH = /^\/scenarios\/([0-9A-HJKMNP-TV-Z]{26})$/i;

type ScenariosContentProps = {
  systems: ScenarioSystem[];
  tags: Tag[];
  initialResult: SearchResult;
};

// API用のクエリ文字列を構築
const buildApiQueryString = (params: {
  systems: string[];
  tags: string[];
  minPlayer: number | null;
  maxPlayer: number | null;
  minPlaytime: number | null;
  maxPlaytime: number | null;
  q: string;
  author: string;
  is: ScenarioCategory | null;
  unmatched: string[];
  sort: SortOption;
}): string => {
  const query = new URLSearchParams();

  if (params.systems.length > 0) {
    query.set('systems', params.systems.join(','));
  }

  if (params.tags.length > 0) {
    query.set('tags', params.tags.join(','));
  }

  if (!isNil(params.minPlayer)) {
    query.set('minPlayer', params.minPlayer.toString());
  }

  if (!isNil(params.maxPlayer)) {
    query.set('maxPlayer', params.maxPlayer.toString());
  }

  if (!isNil(params.minPlaytime)) {
    query.set('minPlaytime', params.minPlaytime.toString());
  }

  if (!isNil(params.maxPlaytime)) {
    query.set('maxPlaytime', params.maxPlaytime.toString());
  }

  if (params.q !== '') {
    query.set('q', params.q);
  }

  if (params.author !== '') {
    query.set('author', params.author);
  }

  if (!isNil(params.is)) {
    query.set('is', params.is);
  }

  if (params.unmatched.length > 0) {
    query.set('unmatched', params.unmatched.join(','));
  }

  if (params.sort !== 'newest') {
    query.set('sort', params.sort);
  }

  const qs = query.toString();
  return qs ? `?${qs}` : '?';
};

export const ScenariosContent = ({
  systems,
  tags,
  initialResult,
}: ScenariosContentProps) => {
  const pathname = usePathname();
  const listSession = useScenarioListSession();
  const selectedScenarioId = SCENARIO_DETAIL_PATH.exec(pathname)?.[1];
  const isDetailOpen = !isNil(selectedScenarioId);
  // ドラフト式フィルター状態（キーワード入力と、詳細表示中の重ねて開く絞り込みパネル）
  const draftState = useFilterDraft();
  // 即時適用のフィルター状態（一覧単独表示の常設絞り込みパネル）。どちらも URL を正とする
  const filterState = useFilterState();

  // ソート状態（URLと同期）
  const [sort, setSort] = useQueryState(
    'sort',
    parseAsStringLiteral(sortOptions).withDefault('newest'),
  );

  const searchQueryString = buildApiQueryString({
    systems: draftState.committed.systems,
    tags: draftState.committed.tags,
    minPlayer: draftState.committed.minPlayer,
    maxPlayer: draftState.committed.maxPlayer,
    minPlaytime: draftState.committed.minPlaytime,
    maxPlaytime: draftState.committed.maxPlaytime,
    q: draftState.committed.q,
    author: draftState.committed.author,
    is: draftState.committed.is,
    unmatched: draftState.committed.unmatched,
    sort,
  });

  const [resultState, setResultState] = useState<ScenarioListSnapshot>(() => {
    const snapshot = listSession.snapshot;
    return snapshot?.queryString === searchQueryString
      ? snapshot
      : { queryString: searchQueryString, result: initialResult, offset: 0 };
  });
  const restoredQuery = useRef<string | null>(
    listSession.snapshot?.queryString === searchQueryString
      ? searchQueryString
      : null,
  );
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // router.refresh() で認証状態だけが変わった場合も、個人分類の件数を更新する。
  useEffect(() => {
    setResultState((previous) => ({
      ...previous,
      result: {
        ...previous.result,
        categoryCounts: initialResult.categoryCounts,
      },
    }));
  }, [initialResult.categoryCounts]);

  // 詳細表示中に条件を変えたとき、詳細側の「戻る」も最新の一覧URLを指すように returnTo を追従させる
  const [returnToParam, setReturnToParam] = useQueryState(
    'returnTo',
    parseAsString.withOptions({
      history: 'replace',
      shallow: false,
      scroll: false,
    }),
  );

  // FilterPanel の選択肢へ変換
  const systemItems = useMemo(
    () =>
      systems.map((system) => ({
        systemId: system.systemId,
        name: system.name,
      })),
    [systems],
  );

  const tagItems = useMemo(
    () =>
      tags.map((tag) => ({
        tagId: tag.tagId,
        name: tag.name,
      })),
    [tags],
  );

  useEffect(() => {
    listSession.snapshot = resultState;
  }, [listSession, resultState]);

  // committed の変更で検索を実行（ドラフトではなく確定値のみ監視）
  useEffect(() => {
    if (restoredQuery.current === searchQueryString) return;
    restoredQuery.current = null;
    const abortController = new AbortController();

    const fetchResults = async () => {
      try {
        const response = await fetch(
          `/api/scenarios/search${searchQueryString}&limit=20&offset=0`,
          { signal: abortController.signal },
        );
        if (response.ok) {
          const data = (await response.json()) as SearchResult;
          setResultState({
            queryString: searchQueryString,
            result: data,
            offset: 0,
          });
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError')
          return;
        getAppLogger(['app', 'scenarios']).error`Search failed: ${error}`;
      }
    };

    fetchResults();

    return () => {
      abortController.abort();
    };
  }, [searchQueryString]);

  // 一覧が並列ルートに保持されている間は、閉じた後に元のカードへフォーカスを戻す。
  useEffect(() => {
    if (pathname !== '/scenarios' || isNil(listSession.openedScenarioId))
      return;
    const scenarioId = listSession.openedScenarioId;
    const frame = requestAnimationFrame(() => {
      listSession.listScrollElement?.scrollTo({ top: listSession.scrollTop });
      const cards = document.querySelectorAll<HTMLAnchorElement>(
        'a[data-scenario-id]',
      );
      const card = Array.from(cards).find(
        (element) => element.dataset.scenarioId === scenarioId,
      );
      card?.focus({ preventScroll: true });
      // 詳細表示中に左ペインで別の行を選んでいた場合、そのカードは復元位置の外にあることがある
      const paneRect = listSession.listScrollElement?.getBoundingClientRect();
      const cardRect = card?.getBoundingClientRect();
      if (
        !isNil(paneRect) &&
        !isNil(cardRect) &&
        (cardRect.top < paneRect.top || cardRect.bottom > paneRect.bottom)
      ) {
        card?.scrollIntoView({ block: 'nearest' });
      }
      listSession.openedScenarioId = null;
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname, listSession]);

  const handleSortChange = useCallback(
    (nextSort: SortOption) => {
      void setSort(nextSort);
    },
    [setSort],
  );

  // もっと見る
  const handleLoadMore = useCallback(async () => {
    if (resultState.queryString !== searchQueryString) return;
    const newOffset = resultState.offset + 20;
    setIsLoadingMore(true);

    try {
      const response = await fetch(
        `/api/scenarios/search${searchQueryString}&limit=20&offset=${newOffset}`,
      );
      if (response.ok) {
        const data = (await response.json()) as SearchResult;
        setResultState((previous) => ({
          queryString: searchQueryString,
          result: {
            scenarios: [...previous.result.scenarios, ...data.scenarios],
            totalCount: data.totalCount,
            categoryCounts: data.categoryCounts,
          },
          offset: newOffset,
        }));
      }
    } catch (error) {
      getAppLogger(['app', 'scenarios']).error`Load more failed: ${error}`;
    } finally {
      setIsLoadingMore(false);
    }
  }, [searchQueryString, resultState.offset, resultState.queryString]);

  const hasMore =
    resultState.queryString === searchQueryString &&
    resultState.result.scenarios.length < resultState.result.totalCount;

  const returnTo =
    searchQueryString === '?' ? '/scenarios' : `/scenarios${searchQueryString}`;

  useEffect(() => {
    if (!isDetailOpen || returnToParam === returnTo) return;
    void setReturnToParam(returnTo);
  }, [isDetailOpen, returnToParam, returnTo, setReturnToParam]);

  return (
    <ScenarioListPanel
      systems={systemItems}
      tags={tagItems}
      draftState={draftState}
      filterState={filterState}
      scenarios={resultState.result.scenarios}
      totalCount={resultState.result.totalCount}
      categoryCounts={resultState.result.categoryCounts}
      sort={sort}
      onSortChange={handleSortChange}
      isLoading={draftState.isPending || filterState.isPending}
      hasMore={hasMore}
      isLoadingMore={isLoadingMore}
      onLoadMore={handleLoadMore}
      onResetFilters={() => draftState.commitWith(DEFAULT_FILTER)}
      returnTo={returnTo}
      variant={isDetailOpen ? 'compact' : 'grid'}
      {...(selectedScenarioId ? { selectedScenarioId } : {})}
      backHref={returnTo}
      listScrollRef={(element) => {
        listSession.listScrollElement = element;
      }}
      onScenarioOpen={(scenarioId) => {
        listSession.snapshot = resultState;
        listSession.openedScenarioId = scenarioId;
        // 復元するスクロール位置はカード一覧のもの。コンパクト表示中は上書きしない
        if (!isDetailOpen) {
          listSession.scrollTop = listSession.listScrollElement?.scrollTop ?? 0;
        }
      }}
    />
  );
};
