import {
  createSearchParamsCache,
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
} from 'nuqs/server';
import { isNotNil } from 'ramda';

import type { SearchParams, SortOption } from './interface';

// ソートオプションの定義
export const sortOptions = [
  'newest',
  'oldest',
  'playtime_asc',
  'playtime_desc',
] as const;

export const scenarioCategories = ['fav', 'played', 'unplayed'] as const;

export type ScenarioCategory = (typeof scenarioCategories)[number];

export const scenarioCategoryLabels = {
  fav: 'お気に入り',
  played: 'プレイ済み',
  unplayed: '未プレイ',
} satisfies Record<ScenarioCategory, string>;

// フィルターUI用パーサー（Client Component で useQueryStates に使用）
export const filterParsers = {
  systems: parseAsArrayOf(parseAsString, ',').withDefault([]),
  tags: parseAsArrayOf(parseAsString, ',').withDefault([]),
  minPlayer: parseAsInteger,
  maxPlayer: parseAsInteger,
  minPlaytime: parseAsInteger,
  maxPlaytime: parseAsInteger,
  q: parseAsString.withDefault(''),
  author: parseAsString.withDefault(''),
  is: parseAsStringLiteral(scenarioCategories),
  unmatched: parseAsArrayOf(parseAsString, ',').withDefault([]),
};

export type FilterParams = {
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
};

// Server Component 用パーサー（filterParsers + sort）
export const searchParamsParsers = {
  ...filterParsers,
  sort: parseAsStringLiteral(sortOptions).withDefault('newest'),
};

// サーバーコンポーネント用のキャッシュ
export const searchParamsCache = createSearchParamsCache(searchParamsParsers);

// URLパラメータから SearchParams 型に変換
export const toSearchParams = (
  parsed: FilterParams & {
    sort: SortOption;
  },
): SearchParams => {
  const params: SearchParams = {};

  if (parsed.systems.length > 0) {
    params.systemIds = parsed.systems;
  }

  if (parsed.tags.length > 0) {
    params.tagIds = parsed.tags;
  }

  if (isNotNil(parsed.minPlayer) || isNotNil(parsed.maxPlayer)) {
    params.playerCount = {
      min: parsed.minPlayer ?? 1,
      max: parsed.maxPlayer ?? 20,
    };
  }

  if (isNotNil(parsed.minPlaytime) || isNotNil(parsed.maxPlaytime)) {
    params.playtime = {
      min: parsed.minPlaytime ?? 1,
      max: parsed.maxPlaytime ?? 240,
    };
  }

  if (parsed.q !== '') {
    params.scenarioName = parsed.q;
  }

  if (parsed.author !== '') {
    params.authorName = parsed.author;
  }

  if (isNotNil(parsed.is)) {
    params.category = parsed.is;
  }

  if (parsed.unmatched.length > 0) {
    params.hasUnmatched = true;
  }

  return params;
};
