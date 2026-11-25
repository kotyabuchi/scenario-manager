import { PublicTab } from '../sessions/_components/PublicTab';
import { SessionPagePanel } from '../sessions/_components/SessionPagePanel';
import {
  getAllSystems,
  getCurrentUserId,
  searchPublicSessions,
} from '../sessions/adapter';
import {
  searchParamsCache,
  toPublicSearchParams,
} from '../sessions/searchParams';

import type { SearchParams } from 'nuqs/server';
export const metadata = { title: '募集' };
export default async function RecruitmentsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const parsed = await searchParamsCache.parse(searchParams);
  const [systemsResult, userId, result] = await Promise.all([
    getAllSystems(),
    getCurrentUserId(),
    searchPublicSessions(
      toPublicSearchParams(parsed),
      parsed.publicSort,
      20,
      0,
    ),
  ]);
  if (!systemsResult.success) throw systemsResult.error;
  if (!result.success) throw result.error;
  const initialParams = {
    systems: parsed.systems ?? [],
    phases: parsed.phases ?? ['RECRUITING', 'PREPARATION'],
    dateFrom: parsed.dateFrom ?? '',
    dateTo: parsed.dateTo ?? '',
    q: parsed.q ?? '',
  };
  return (
    <SessionPagePanel
      title="募集"
      description="参加するセッションを見つける"
      createAction={{
        href: '/sessions/new',
        label: 'セッションを募集',
        compactLabel: '募集作成',
      }}
    >
      <PublicTab
        viewerId={userId}
        systems={systemsResult.data}
        initialResult={result.data}
        initialParams={initialParams}
        isLoggedIn={Boolean(userId)}
      />
    </SessionPagePanel>
  );
}
