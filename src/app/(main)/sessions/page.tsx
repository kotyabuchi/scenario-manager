import { redirect } from 'next/navigation';

import { LoginPrompt } from './_components/LoginPrompt';
import { SessionPagePanel } from './_components/SessionPagePanel';
import { UpcomingTab } from './_components/UpcomingTab';
import { getCurrentUserId, getUpcomingSessions } from './adapter';
import { resolveLegacySessionUrl, resolveSessionReturnTo } from './routeState';
import { searchParamsCache } from './searchParams';

import type { SearchParams } from 'nuqs/server';
import type { UpcomingSortOption } from './interface';

export const metadata = { title: 'セッション' };
export default async function SessionsPage({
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
  const legacy = resolveLegacySessionUrl(query);
  if (legacy) redirect(legacy);
  const parsed = await searchParamsCache.parse(raw);
  const userId = await getCurrentUserId();
  if (!userId)
    return (
      <LoginPrompt
        message="参加予定を確認するにはログインが必要です"
        returnTo={resolveSessionReturnTo(`/sessions?${query}`)}
      />
    );
  const sort = parsed.upcomingSort as UpcomingSortOption;
  const [scheduled, unscheduled] = await Promise.all([
    getUpcomingSessions(userId, sort, 20, 0, 'scheduled'),
    getUpcomingSessions(userId, sort, 20, 0, 'unscheduled'),
  ]);
  if (!scheduled.success) throw scheduled.error;
  if (!unscheduled.success) throw unscheduled.error;
  const initialResult = {
    sessions: [...scheduled.data.sessions, ...unscheduled.data.sessions],
    totalCount: scheduled.data.totalCount + unscheduled.data.totalCount,
  };
  return (
    <SessionPagePanel
      title="セッション"
      description="参加・主催しているセッション"
      createAction={{
        href: '/sessions/new',
        label: 'セッションを作成',
        compactLabel: '新規作成',
      }}
      link={{ href: '/sessions/history', label: '過去のセッション' }}
    >
      <UpcomingTab
        initialResult={initialResult}
        initialScheduledResult={scheduled.data}
        initialUnscheduledResult={unscheduled.data}
        viewerId={userId}
      />
    </SessionPagePanel>
  );
}
