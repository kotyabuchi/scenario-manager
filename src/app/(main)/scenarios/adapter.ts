import { isNil } from 'ramda';
import { ulid } from 'ulid';

import { scenarioCategories } from './searchParams';

import { createDbClient } from '@/lib/supabase/server';
import { camelCaseKeys } from '@/lib/supabase/transform';
import { err, ok, type Result } from '@/types/result';

import type {
  CreateScenarioInput,
  ScenarioCategoryCounts,
  ScenarioSystem,
  ScenarioWithRelations,
  SearchParams,
  SearchResult,
  SortOption,
  Tag,
} from './interface';
import type { ScenarioCategory } from './searchParams';

type SearchScenariosResult = Omit<SearchResult, 'categoryCounts'>;

const [FAVORITE_CATEGORY, , UNPLAYED_CATEGORY] = scenarioCategories;

const PREFERENCE_COLUMNS = {
  scenarioId: 'scenario_id',
  userId: 'user_id',
  isLike: 'is_like',
  isPlayed: 'is_played',
} as const;

const SCENARIO_ID_COLUMN = 'scenario_id';

/** 件数を取得できなかったときの値。件数は補助的な表示なので、一覧の表示は止めない */
export const UNKNOWN_CATEGORY_COUNTS: ScenarioCategoryCounts = {
  all: null,
  fav: null,
  played: null,
  unplayed: null,
};

const emptySearchResult = (): SearchScenariosResult => ({
  scenarios: [],
  totalCount: 0,
});

const escapeLikePattern = (value: string): string =>
  value.replace(/[\\%_]/g, '\\$&');

/** PostgREST の論理式内で、区切り文字を値の一部として扱う。 */
const quoteFilterValue = (value: string) =>
  `"${value.replace(/[\\"]/gu, '\\$&')}"`;

const formatNotIn = (ids: string[]) =>
  `(${ids.map(quoteFilterValue).join(',')})`;

const intersectScenarioIds = (
  left: string[] | null,
  right: string[],
): string[] => {
  if (isNil(left)) return right;

  const rightIds = new Set(right);
  return left.filter((scenarioId) => rightIds.has(scenarioId));
};

/**
 * 指定タグを持つシナリオIDを取得する。除外ではいずれかのタグがあれば対象にする。
 */
const getTagFilteredIds = async (
  supabase: Awaited<ReturnType<typeof createDbClient>>,
  tagIds: string[],
  matchAll: boolean,
): Promise<string[] | null> => {
  if (tagIds.length === 0) return null;
  const { data: tagData, error } = await supabase
    .from('scenario_tags')
    .select('scenario_id')
    .in('tag_id', tagIds);

  if (error) throw new Error(error.message);

  if (!matchAll) return [...new Set(tagData.map((row) => row.scenario_id))];

  const scenarioTagCounts = new Map<string, number>();
  for (const row of tagData) {
    const count = scenarioTagCounts.get(row.scenario_id) ?? 0;
    scenarioTagCounts.set(row.scenario_id, count + 1);
  }

  const ids: string[] = [];
  for (const [scenarioId, count] of scenarioTagCounts) {
    if (count >= tagIds.length) {
      ids.push(scenarioId);
    }
  }
  return ids;
};

/** 分類に対応するフラグが立ったシナリオIDを取得する。 */
const getPreferenceScenarioIds = async (
  supabase: Awaited<ReturnType<typeof createDbClient>>,
  userId: string,
  column: typeof PREFERENCE_COLUMNS.isLike | typeof PREFERENCE_COLUMNS.isPlayed,
) => {
  const { data, error } = await supabase
    .from('user_scenario_preferences')
    .select(PREFERENCE_COLUMNS.scenarioId)
    .eq(PREFERENCE_COLUMNS.userId, userId)
    .eq(column, true);
  if (error) throw new Error(error.message);
  return data.map((preference) => preference.scenario_id);
};

const preferenceColumn = (category: ScenarioCategory) =>
  category === FAVORITE_CATEGORY
    ? PREFERENCE_COLUMNS.isLike
    : PREFERENCE_COLUMNS.isPlayed;

/**
 * ベースクエリにフィルタを適用する
 */
const applyFilters = <
  T extends {
    in: (col: string, values: string[]) => T;
    ilike: (col: string, pattern: string) => T;
    not: (col: string, operator: string, value: string) => T;
    or: (filters: string) => T;
    lte: (col: string, value: number) => T;
    gte: (col: string, value: number) => T;
  },
>(
  query: T,
  params: SearchParams,
  includedScenarioIds: string[] | null,
  excludedScenarioIds: string[] | null,
): T => {
  let q = query;

  if (!isNil(params.systemIds) && params.systemIds.length > 0) {
    q = q.in('scenario_system_id', params.systemIds);
  }
  if (params.excludedSystemIds?.length) {
    q = q.not(
      'scenario_system_id',
      'in',
      formatNotIn(params.excludedSystemIds),
    );
  }

  if (!isNil(params.scenarioName) && params.scenarioName.trim() !== '') {
    q = q.ilike('name', `%${params.scenarioName}%`);
  }

  if (!isNil(params.authorName) && params.authorName.trim() !== '') {
    q = q.ilike('author', `%${escapeLikePattern(params.authorName.trim())}%`);
  }
  for (const name of params.excludedScenarioNames ?? []) {
    if (name.trim() === '') continue;
    q = q.not('name', 'ilike', `%${escapeLikePattern(name)}%`);
  }
  for (const author of params.excludedAuthorNames ?? []) {
    const name = author.trim();
    if (name === '') continue;
    const pattern = quoteFilterValue(`%${escapeLikePattern(name)}%`);
    q = q.or(`author.is.null,author.not.ilike.${pattern}`);
  }

  if (!isNil(params.playerCount)) {
    q = q
      .lte('min_player', params.playerCount.max)
      .gte('max_player', params.playerCount.min);
  }

  if (!isNil(params.playtime)) {
    const minMinutes = params.playtime.min * 60;
    const maxMinutes = params.playtime.max * 60;
    q = q.lte('min_playtime', maxMinutes).gte('max_playtime', minMinutes);
  }

  if (!isNil(includedScenarioIds)) {
    q = q.in(SCENARIO_ID_COLUMN, includedScenarioIds);
  }

  if (!isNil(excludedScenarioIds) && excludedScenarioIds.length > 0) {
    q = q.not(SCENARIO_ID_COLUMN, 'in', formatNotIn(excludedScenarioIds));
  }

  return q;
};

/**
 * シナリオを検索する
 */
export const searchScenarios = async (
  params: SearchParams,
  sort: SortOption = 'newest',
  limit = 20,
  offset = 0,
): Promise<Result<SearchScenariosResult>> => {
  try {
    if (params.hasUnmatched === true) {
      return ok(emptySearchResult());
    }

    const categories = [
      ...(isNil(params.category)
        ? []
        : [{ category: params.category, isExcluded: false }]),
      ...(params.excludedCategories ?? []).map((category) => ({
        category,
        isExcluded: true,
      })),
    ];
    const { userId } = params;
    if (categories.length > 0 && isNil(userId)) {
      return ok(emptySearchResult());
    }

    const supabase = await createDbClient();

    // プレイ済みと未プレイは同じフラグを参照するので、取得を一度にまとめる。
    const columns = new Set(
      categories.map(({ category }) => preferenceColumn(category)),
    );
    const readPreferences = (column: ReturnType<typeof preferenceColumn>) =>
      !isNil(userId) && columns.has(column)
        ? getPreferenceScenarioIds(supabase, userId, column)
        : [];
    const [tagIncluded, tagExcluded, favoriteIds, playedIds] =
      await Promise.all([
        getTagFilteredIds(supabase, [...new Set(params.tagIds)], true),
        getTagFilteredIds(supabase, params.excludedTagIds ?? [], false),
        readPreferences(PREFERENCE_COLUMNS.isLike),
        readPreferences(PREFERENCE_COLUMNS.isPlayed),
      ]);
    let includedScenarioIds = tagIncluded;
    const excluded = new Set(tagExcluded);
    for (const { category, isExcluded } of categories) {
      const ids = category === FAVORITE_CATEGORY ? favoriteIds : playedIds;
      // 未プレイは「プレイ済みに含まれない」ため、除外するとプレイ済みだけになる。
      if (isExcluded !== (category === UNPLAYED_CATEGORY)) {
        for (const id of ids) excluded.add(id);
      } else {
        includedScenarioIds = intersectScenarioIds(includedScenarioIds, ids);
      }
    }
    if (includedScenarioIds?.length === 0) return ok(emptySearchResult());

    // 全ソートオプションはDB側ソート＋ページネーション
    return searchWithDbSort(
      supabase,
      params,
      includedScenarioIds,
      [...excluded],
      sort,
      limit,
      offset,
    );
  } catch (e) {
    return err(e instanceof Error ? e : new Error('Unknown error'));
  }
};

/**
 * シナリオ分類ごとの全体件数を取得する
 */
export const getScenarioCategoryCounts = async (
  userId: string | null,
): Promise<Result<ScenarioCategoryCounts>> => {
  try {
    const supabase = await createDbClient();
    const { count: allCount, error: allError } = await supabase
      .from('scenarios')
      .select('*', { count: 'exact', head: true });

    if (allError) {
      return err(new Error(allError.message));
    }

    const all = allCount ?? 0;
    if (isNil(userId)) {
      return ok({ all, fav: null, played: null, unplayed: null });
    }

    const [favoriteResult, playedResult] = await Promise.all([
      supabase
        .from('user_scenario_preferences')
        .select('*', { count: 'exact', head: true })
        .eq(PREFERENCE_COLUMNS.userId, userId)
        .eq(PREFERENCE_COLUMNS.isLike, true),
      supabase
        .from('user_scenario_preferences')
        .select('*', { count: 'exact', head: true })
        .eq(PREFERENCE_COLUMNS.userId, userId)
        .eq(PREFERENCE_COLUMNS.isPlayed, true),
    ]);

    if (favoriteResult.error) {
      return err(new Error(favoriteResult.error.message));
    }

    if (playedResult.error) {
      return err(new Error(playedResult.error.message));
    }

    const fav = favoriteResult.count ?? 0;
    const played = playedResult.count ?? 0;
    return ok({ all, fav, played, unplayed: all - played });
  } catch (e) {
    return err(e instanceof Error ? e : new Error('Unknown error'));
  }
};

/**
 * DB側ソート
 */
const searchWithDbSort = async (
  supabase: Awaited<ReturnType<typeof createDbClient>>,
  params: SearchParams,
  includedScenarioIds: string[] | null,
  excludedScenarioIds: string[] | null,
  sort: SortOption,
  limit: number,
  offset: number,
): Promise<Result<SearchScenariosResult>> => {
  let query = supabase
    .from('scenarios')
    .select(
      '*, system:scenario_systems(*), scenarioTags:scenario_tags(tag:tags(*))',
      { count: 'exact' },
    );

  query = applyFilters(query, params, includedScenarioIds, excludedScenarioIds);

  // ソート（生成カラムで COALESCE 済みの値を使用、scenario_id をタイブレーカーに）
  switch (sort) {
    case 'newest':
      query = query.order('created_at', { ascending: false });
      break;
    case 'oldest':
      query = query.order('created_at', { ascending: true });
      break;
    case 'playtime_asc':
      query = query.order('sort_playtime_asc', {
        ascending: true,
        nullsFirst: false,
      });
      break;
    case 'playtime_desc':
      query = query.order('sort_playtime_desc', {
        ascending: false,
        nullsFirst: false,
      });
      break;
  }
  query = query
    .order('scenario_id', { ascending: false })
    .range(offset, offset + limit - 1);

  const { data, error, count } = await query;

  if (error) {
    return err(new Error(error.message));
  }

  return ok({
    scenarios: (data ?? []).map(
      (s) =>
        camelCaseKeys(s as Record<string, unknown>) as ScenarioWithRelations,
    ),
    totalCount: count ?? 0,
  });
};

/**
 * シナリオをIDで取得する
 */
export const getScenarioById = async (
  id: string,
): Promise<Result<ScenarioWithRelations | null>> => {
  try {
    const supabase = await createDbClient();
    const { data, error } = await supabase
      .from('scenarios')
      .select(
        '*, system:scenario_systems(*), scenarioTags:scenario_tags(tag:tags(*))',
      )
      .eq('scenario_id', id)
      .maybeSingle();

    if (error) {
      return err(new Error(error.message));
    }

    return ok(
      data
        ? (camelCaseKeys(
            data as Record<string, unknown>,
          ) as ScenarioWithRelations)
        : null,
    );
  } catch (e) {
    return err(e instanceof Error ? e : new Error('Unknown error'));
  }
};

/**
 * 全システムを取得する
 */
export const getAllSystems = async (): Promise<Result<ScenarioSystem[]>> => {
  try {
    const supabase = await createDbClient();
    const { data, error } = await supabase
      .from('scenario_systems')
      .select('*')
      .order('name', { ascending: true });

    if (error) {
      return err(new Error(error.message));
    }

    return ok(
      (data ?? []).map(
        (s) => camelCaseKeys(s as Record<string, unknown>) as ScenarioSystem,
      ),
    );
  } catch (e) {
    return err(e instanceof Error ? e : new Error('Unknown error'));
  }
};

/**
 * 全タグを取得する
 */
export const getAllTags = async (): Promise<Result<Tag[]>> => {
  try {
    const supabase = await createDbClient();
    const { data, error } = await supabase
      .from('tags')
      .select('*')
      .order('name', { ascending: true });

    if (error) {
      return err(new Error(error.message));
    }

    return ok(
      (data ?? []).map(
        (s) => camelCaseKeys(s as Record<string, unknown>) as Tag,
      ),
    );
  } catch (e) {
    return err(e instanceof Error ? e : new Error('Unknown error'));
  }
};

/**
 * Supabase Auth UIDでユーザーを取得する
 */
export const getUserByAuthUserId = async (
  authUserId: string,
): Promise<Result<{ userId: string; role: string } | null>> => {
  try {
    const supabase = await createDbClient();
    const { data, error } = await supabase
      .from('users')
      .select('user_id, role')
      .eq('auth_user_id', authUserId)
      .maybeSingle();

    if (error) {
      return err(new Error(error.message));
    }

    return ok(data ? { userId: data.user_id, role: data.role } : null);
  } catch (e) {
    return err(
      e instanceof Error ? e : new Error('ユーザーの取得に失敗しました'),
    );
  }
};

/**
 * 同一システム内でシナリオ名が重複しているかチェック
 */
export const checkScenarioNameDuplicate = async (params: {
  name: string;
  scenarioSystemId: string;
}): Promise<Result<{ isDuplicate: boolean; existingScenarioId?: string }>> => {
  try {
    const supabase = await createDbClient();
    const { data: existing } = await supabase
      .from('scenarios')
      .select('scenario_id')
      .eq('scenario_system_id', params.scenarioSystemId)
      .eq('name', params.name)
      .maybeSingle();

    if (existing) {
      return ok({
        isDuplicate: true,
        existingScenarioId: existing.scenario_id,
      });
    }

    return ok({ isDuplicate: false });
  } catch (e) {
    return err(
      e instanceof Error
        ? e
        : new Error('シナリオ名の重複チェックに失敗しました'),
    );
  }
};

/**
 * 配布URLが重複しているかチェック
 */
export const checkDistributeUrlDuplicate = async (params: {
  distributeUrl?: string;
}): Promise<
  Result<{
    isDuplicate: boolean;
    existingScenarioId?: string;
    existingScenarioName?: string;
  }>
> => {
  try {
    if (isNil(params.distributeUrl)) {
      return ok({ isDuplicate: false });
    }

    const normalizedUrl = params.distributeUrl.replace(/\/+$/, '');

    const supabase = await createDbClient();
    const { data: existing } = await supabase
      .from('scenarios')
      .select('scenario_id, name')
      .eq('distribute_url', normalizedUrl)
      .maybeSingle();

    if (existing) {
      return ok({
        isDuplicate: true,
        existingScenarioId: existing.scenario_id,
        existingScenarioName: existing.name,
      });
    }

    return ok({ isDuplicate: false });
  } catch (e) {
    return err(
      e instanceof Error ? e : new Error('配布URLの重複チェックに失敗しました'),
    );
  }
};

/**
 * シナリオを作成する
 */
export const createScenario = async (
  input: CreateScenarioInput,
  userId: string,
): Promise<Result<{ scenarioId: string }>> => {
  try {
    const supabase = await createDbClient();

    const normalizedDistributeUrl = !isNil(input.distributeUrl)
      ? input.distributeUrl.replace(/\/+$/, '')
      : null;

    const scenarioId = ulid();

    const { error: insertError } = await supabase.from('scenarios').insert({
      scenario_id: scenarioId,
      name: input.name,
      scenario_system_id: input.scenarioSystemId,
      handout_type: input.handoutType,
      author: input.author ?? null,
      description: input.description ?? null,
      min_player: input.minPlayer ?? null,
      max_player: input.maxPlayer ?? null,
      min_playtime: input.minPlaytime ?? null,
      max_playtime: input.maxPlaytime ?? null,
      scenario_image_url: input.scenarioImageUrl ?? null,
      distribute_url: normalizedDistributeUrl,
      created_by_id: userId,
      source_type: input.sourceType ?? 'manual',
      source_url: input.sourceUrl ?? null,
      source_fetched_at: input.sourceFetchedAt ?? null,
    });

    if (insertError) {
      return err(new Error('シナリオの作成に失敗しました'));
    }

    // タグがある場合は紐付け
    if (!isNil(input.tagIds) && input.tagIds.length > 0) {
      await supabase.from('scenario_tags').insert(
        input.tagIds.map((tagId) => ({
          scenario_id: scenarioId,
          tag_id: tagId,
        })),
      );
    }

    return ok({ scenarioId });
  } catch (e) {
    return err(
      e instanceof Error ? e : new Error('シナリオの作成に失敗しました'),
    );
  }
};
