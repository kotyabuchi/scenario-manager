import { preload } from 'react-dom';
import { redirect } from 'next/navigation';
import { isNil } from 'ramda';

import { getCurrentUserId } from '../adapter';
import { buildUpcomingListUrl } from '../listQueries';
import { resolveLegacySessionUrl } from '../routeState';
import { searchParamsCache } from '../searchParams';

import type { SearchParams } from 'nuqs/server';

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
  const userId = await getCurrentUserId();
  if (isNil(userId)) return null;

  const { upcomingSort } = await searchParamsCache.parse(raw);
  for (const group of ['scheduled', 'unscheduled'] as const) {
    preload(buildUpcomingListUrl(upcomingSort, group, 0), {
      as: 'fetch',
      crossOrigin: 'anonymous',
    });
  }
  return null;
}
