'use client';

import { useCallback, useEffect, useMemo } from 'react';
import {
  hashKey,
  keepPreviousData,
  useInfiniteQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { usePathname } from 'next/navigation';
import { useQueryState } from 'nuqs';
import { isNil } from 'ramda';

import { scenarioListQueryOptions } from '../listQuery';
import {
  DEFAULT_FILTER,
  searchParamsParsers,
  serializeSearchParams,
} from '../searchParams';
import { ScenarioListPanel } from './ScenarioListPanel';
import { useScenarioListSession } from './ScenarioListSession';

import {
  useFilterDraft,
  useFilterState,
} from '@/components/blocks/FilterPanel';
import { useAuth } from '@/context';

import type {
  ScenarioSystem,
  SearchResult,
  SortOption,
  Tag,
} from '../interface';
import type { scenarioListKeys } from '../listQuery';
import type { FilterParams } from '../searchParams';

/** 詳細（インターセプト）を開いているときのパス。一覧は並列ルートに残ったまま描画される */
const SCENARIO_DETAIL_PATH = /^\/scenarios\/([0-9A-HJKMNP-TV-Z]{26})$/i;

type ScenariosContentProps = {
  systems: ScenarioSystem[];
  tags: Tag[];
  initialQuery?: {
    key: ReturnType<typeof scenarioListKeys.list>;
    result: SearchResult;
    updatedAt: number;
  };
};

export const ScenariosContent = ({
  systems,
  tags,
  initialQuery,
}: ScenariosContentProps) => {
  const pathname = usePathname();
  const { user } = useAuth();
  const viewerId = user?.userId ?? null;
  const queryClient = useQueryClient();
  const listSession = useScenarioListSession();
  const selectedScenarioId = SCENARIO_DETAIL_PATH.exec(pathname)?.[1];
  const isDetailOpen = !isNil(selectedScenarioId);
  const [sort, setSort] = useQueryState('sort', {
    ...searchParamsParsers.sort,
    shallow: true,
    scroll: false,
  });
  const prefetchFilter = useCallback(
    (next: FilterParams) => {
      void queryClient.prefetchInfiniteQuery(
        scenarioListQueryOptions(viewerId, next, sort),
      );
    },
    [queryClient, sort, viewerId],
  );

  const draftState = useFilterDraft({ onCommit: prefetchFilter });
  const filterState = useFilterState({ onClear: prefetchFilter });
  const { committed } = draftState;
  const options = scenarioListQueryOptions(viewerId, committed, sort);
  const initialData =
    !isNil(initialQuery) &&
    hashKey(initialQuery.key) === hashKey(options.queryKey)
      ? {
          initialData: {
            pages: [initialQuery.result],
            pageParams: [options.initialPageParam],
          },
          initialDataUpdatedAt: initialQuery.updatedAt,
        }
      : {};
  const {
    data,
    isLoading,
    isFetching,
    isPlaceholderData,
    isError,
    isFetchNextPageError,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useInfiniteQuery({
    ...options,
    ...initialData,
    // 個人の分類件数を含むので、閲覧者が切り替わったら前の結果を引き継がない。
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[2] === viewerId
        ? keepPreviousData(previous)
        : undefined,
  });
  const scenarios = useMemo(
    () => data?.pages.flatMap((page) => page.scenarios) ?? [],
    [data],
  );
  const latestPage = data?.pages.at(-1);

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
      void queryClient.prefetchInfiniteQuery(
        scenarioListQueryOptions(viewerId, committed, nextSort),
      );
      void setSort(nextSort);
    },
    [committed, queryClient, setSort, viewerId],
  );

  const loadNextPage = () => {
    void fetchNextPage({ cancelRefetch: false });
  };
  const retry = () => {
    if (isFetchNextPageError) {
      loadNextPage();
    } else {
      void refetch({ cancelRefetch: false });
    }
  };
  const returnTo = serializeSearchParams('/scenarios', { ...committed, sort });

  return (
    <ScenarioListPanel
      systems={systemItems}
      tags={tagItems}
      draftState={draftState}
      filterState={filterState}
      scenarios={scenarios}
      totalCount={latestPage?.totalCount ?? 0}
      categoryCounts={latestPage?.categoryCounts}
      sort={sort}
      onSortChange={handleSortChange}
      isLoading={isLoading}
      isFetching={isFetching}
      isShowingPreviousData={isPlaceholderData}
      hasMore={hasNextPage && !isPlaceholderData && !isError}
      isLoadingMore={isFetchingNextPage}
      onLoadMore={loadNextPage}
      {...(isError ? { onRetry: retry } : {})}
      onResetFilters={() => draftState.commitWith(DEFAULT_FILTER)}
      returnTo={returnTo}
      variant={isDetailOpen ? 'compact' : 'grid'}
      {...(selectedScenarioId ? { selectedScenarioId } : {})}
      backHref={returnTo}
      listScrollRef={(element) => {
        listSession.listScrollElement = element;
      }}
      onScenarioOpen={(scenarioId) => {
        listSession.openedScenarioId = scenarioId;
        // 復元するスクロール位置はカード一覧のもの。コンパクト表示中は上書きしない
        if (!isDetailOpen) {
          listSession.scrollTop = listSession.listScrollElement?.scrollTop ?? 0;
        }
      }}
    />
  );
};
