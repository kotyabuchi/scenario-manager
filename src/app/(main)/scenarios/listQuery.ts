import { infiniteQueryOptions } from '@tanstack/react-query';

import { serializeSearchParams } from './searchParams';

import type { SearchResult, SortOption } from './interface';
import type { FilterParams } from './searchParams';

export const SCENARIO_LIST_PAGE_SIZE = 20;

const sortUnique = <T extends string>(values: T[]) =>
  [...new Set(values)].sort();

const normalizeValues = (values: string[]) =>
  sortUnique(values.map((value) => value.trim()).filter(Boolean));

const serializeListSearch = (filter: FilterParams, sort: SortOption) =>
  serializeSearchParams({
    ...filter,
    systems: normalizeValues(filter.systems),
    tags: normalizeValues(filter.tags),
    q: filter.q.trim(),
    author: filter.author.trim(),
    unmatched: sortUnique(filter.unmatched),
    notSystems: normalizeValues(filter.notSystems),
    notTags: normalizeValues(filter.notTags),
    notAuthor: normalizeValues(filter.notAuthor),
    notQ: normalizeValues(filter.notQ),
    notIs: sortUnique(filter.notIs),
    sort,
  });

const scenarioLists = ['scenarios', 'list'] as const;

/** 閲覧者と確定条件で一覧キャッシュを識別する。 */
export const scenarioListKeys = {
  all: scenarioLists,
  list: (viewerId: string | null, filter: FilterParams, sort: SortOption) =>
    [...scenarioLists, viewerId, serializeListSearch(filter, sort)] as const,
};

/** 確定条件と取得範囲から検索 API の URL を組み立てる。 */
export const buildScenarioSearchUrl = (
  filter: FilterParams,
  sort: SortOption,
  offset: number,
) => {
  const query = new URLSearchParams(serializeListSearch(filter, sort));
  query.set('limit', String(SCENARIO_LIST_PAGE_SIZE));
  query.set('offset', String(offset));
  return `/api/scenarios/search?${query}`;
};

/** 先行取得と一覧表示で同じクエリを使う。 */
export const scenarioListQueryOptions = (
  viewerId: string | null,
  filter: FilterParams,
  sort: SortOption,
) =>
  infiniteQueryOptions({
    queryKey: scenarioListKeys.list(viewerId, filter, sort),
    queryFn: async ({ pageParam, signal }): Promise<SearchResult> => {
      const response = await fetch(
        buildScenarioSearchUrl(filter, sort, pageParam),
        { signal },
      );
      if (!response.ok) {
        throw new Error(`シナリオの検索に失敗しました (${response.status})`);
      }
      return response.json();
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, pages) => {
      const loadedCount = pages.reduce(
        (count, page) => count + page.scenarios.length,
        0,
      );
      return loadedCount < lastPage.totalCount
        ? pages.length * SCENARIO_LIST_PAGE_SIZE
        : undefined;
    },
  });
