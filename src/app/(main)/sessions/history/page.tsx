import { HistoryTab } from '../_components/HistoryTab';
import { LoginPrompt } from '../_components/LoginPrompt';
import { SessionPagePanel } from '../_components/SessionPagePanel';
import {
  getAllSystems,
  getCurrentUserId,
  getHistorySessions,
} from '../adapter';
import { resolveSessionReturnTo } from '../routeState';
import { searchParamsCache } from '../searchParams';

import type { SearchParams } from 'nuqs/server';
import type {
  HistorySortOption,
  RoleFilterValue,
  StatusFilterValue,
} from '../interface';
export const metadata = { title: 'セッション履歴' };
export default async function SessionHistoryPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const raw = await searchParams;
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(raw)) {
    for (const item of Array.isArray(value)
      ? value
      : value === undefined
        ? []
        : [value])
      query.append(key, item);
  }
  const parsed = await searchParamsCache.parse(raw);
  const userId = await getCurrentUserId();
  if (!userId)
    return (
      <LoginPrompt
        message="参加履歴を確認するにはログインが必要です"
        returnTo={resolveSessionReturnTo(
          `/sessions/history?${query}`,
          '/sessions/history',
        )}
      />
    );
  const roles = parsed.roles.filter(
    (role): role is RoleFilterValue =>
      role === 'keeper' || role === 'player' || role === 'spectator',
  );
  const statuses = parsed.statuses.filter(
    (status): status is StatusFilterValue =>
      status === 'completed' || status === 'cancelled',
  );
  const systems = parsed.historySystems ?? [];
  const [systemsResult, result] = await Promise.all([
    getAllSystems(),
    getHistorySessions(
      userId,
      roles,
      statuses,
      systems,
      parsed.historySort as HistorySortOption,
      20,
      0,
    ),
  ]);
  if (!systemsResult.success) throw systemsResult.error;
  if (!result.success) throw result.error;
  return (
    <SessionPagePanel
      title="セッション履歴"
      link={{ href: '/sessions', label: 'セッション一覧に戻る' }}
    >
      <HistoryTab
        viewerId={userId}
        systems={systemsResult.data}
        initialResult={result.data}
        initialRoles={roles}
        initialStatuses={statuses}
        initialSystems={systems}
      />
    </SessionPagePanel>
  );
}
