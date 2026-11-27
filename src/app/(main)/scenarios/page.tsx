import { Suspense } from 'react';
import { isNil } from 'ramda';

import { ScenariosContent } from './_components/ScenariosContent';
import * as styles from './_components/styles';
import {
  getAllSystems,
  getAllTags,
  getScenarioCategoryCounts,
  getUserByAuthUserId,
  searchScenarios,
  UNKNOWN_CATEGORY_COUNTS,
} from './adapter';
import { SCENARIO_LIST_PAGE_SIZE, scenarioListKeys } from './listQuery';
import { searchParamsCache, toSearchParams } from './searchParams';

import { Spinner } from '@/components/elements';
import { getAppLogger } from '@/lib/logger';
import { createClient } from '@/lib/supabase/server';

import type { SearchParams as NuqsSearchParams } from 'nuqs/server';

export const metadata = {
  title: 'シナリオ検索',
  description: 'TRPGシナリオを検索',
};

type PageProps = {
  searchParams: Promise<NuqsSearchParams>;
};

const ScenariosLoading = () => (
  <div className={styles.scenarioListEmpty}>
    <Spinner size="lg" />
    <span className={styles.scenarioListEmptyText}>読み込み中...</span>
  </div>
);

export default async function ScenariosPage({ searchParams }: PageProps) {
  // nuqsで型安全にパース
  const parsed = await searchParamsCache.parse(searchParams);
  const params = toSearchParams(parsed);
  const sort = parsed.sort;

  const supabase = await createClient();
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  let userId: string | null = null;
  if (!isNil(authUser)) {
    const userResult = await getUserByAuthUserId(authUser.id);
    if (userResult.success && !isNil(userResult.data)) {
      userId = userResult.data.userId;
    }
  }

  // 並行してデータ取得
  const [systemsResult, tagsResult, scenariosResult] = await Promise.all([
    getAllSystems(),
    getAllTags(),
    searchScenarios(params, sort, SCENARIO_LIST_PAGE_SIZE, 0),
  ]);
  const categoryCountsResult = await getScenarioCategoryCounts(userId);
  // 件数は補助的な表示なので、取得に失敗しても一覧は表示する
  if (!categoryCountsResult.success) {
    getAppLogger(['app', 'scenarios'])
      .error`Category counts fetch error: ${categoryCountsResult.error}`;
  }
  const categoryCounts = categoryCountsResult.success
    ? categoryCountsResult.data
    : UNKNOWN_CATEGORY_COUNTS;

  if (!systemsResult.success || !tagsResult.success) {
    // エラーの詳細をログ出力
    if (!systemsResult.success) {
      getAppLogger(['app', 'scenarios'])
        .error`Systems fetch error: ${systemsResult.error}`;
    }
    if (!tagsResult.success) {
      getAppLogger(['app', 'scenarios'])
        .error`Tags fetch error: ${tagsResult.error}`;
    }
    return (
      <div className={styles.pageContainer}>
        <div className={styles.scenarioListEmpty}>
          <span className={styles.scenarioListEmptyText}>
            データの取得に失敗しました
          </span>
        </div>
      </div>
    );
  }

  const initialQuery = scenariosResult.success
    ? {
        key: scenarioListKeys.list(userId, parsed, sort),
        result: { ...scenariosResult.data, categoryCounts },
        updatedAt: Date.now(),
      }
    : null;

  return (
    <div className={styles.pageContainer}>
      <Suspense fallback={<ScenariosLoading />}>
        <ScenariosContent
          systems={systemsResult.data}
          tags={tagsResult.data}
          {...(isNil(initialQuery) ? {} : { initialQuery })}
        />
      </Suspense>
    </div>
  );
}
