import { NextResponse } from 'next/server';

import { upcomingQuerySchema } from '../schema';

import {
  getCurrentUserId,
  getUpcomingSessions,
} from '@/app/(main)/sessions/adapter';

import type { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  const parsed = upcomingQuerySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams),
  );
  if (!parsed.success)
    return NextResponse.json(
      { error: '検索条件が正しくありません' },
      { status: 400 },
    );
  const userId = await getCurrentUserId();
  if (!userId)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { sort, limit, offset, group } = parsed.data;
  const result = await getUpcomingSessions(userId, sort, limit, offset, group);
  if (!result.success)
    return NextResponse.json({ error: result.error.message }, { status: 500 });
  return NextResponse.json(result.data, {
    headers: { 'Cache-Control': 'private, no-store' },
  });
}
