import { createClient } from '@supabase/supabase-js';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { getUpcomingSessions, mergeAndSortActivities } from '../adapter';

import { createDbClient } from '@/lib/supabase/server';

import type { Database } from '@/db/types';
import type { ActivityItem } from '../interface';

vi.mock('@/lib/supabase/server', () => ({ createDbClient: vi.fn() }));

describe('getUpcomingSessions', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.mocked(createDbClient).mockReset();
  });

  const mockDbFetch = () => {
    const fetchSessions = vi.fn<typeof fetch>();
    vi.mocked(createDbClient).mockResolvedValue(
      createClient<Database>('https://supabase.example.test', 'test-key', {
        auth: { persistSession: false },
        global: { fetch: fetchSessions },
      }),
    );
    return fetchSessions;
  };

  it('JSTの今日以降に主催・担当・参加するセッションを日程順で最大4件取得する', async () => {
    vi.setSystemTime(new Date('2026-11-29T15:30:00Z'));
    const rows = [
      {
        game_session_id: 'organizer-only',
        created_by_id: 'viewer',
        schedule_date: '2026-11-30T20:00:00',
        participants: [],
      },
      {
        game_session_id: 'keeper-only',
        keeper_id: 'viewer',
        schedule_date: '2026-12-01T20:00:00',
        participants: [],
      },
      {
        game_session_id: 'participant-only',
        schedule_date: '2026-12-02T19:00:00',
        participants: [{ user_id: 'viewer' }, { user_id: 'other-player' }],
      },
      {
        game_session_id: 'also-participant',
        created_by_id: 'viewer',
        schedule_date: '2026-12-02T20:00:00',
        participants: [{ user_id: 'viewer' }],
      },
    ];
    const fetchSessions = mockDbFetch()
      .mockResolvedValueOnce(
        Response.json([
          { session_id: 'participant-only' },
          { session_id: 'also-participant' },
        ]),
      )
      .mockResolvedValueOnce(Response.json(rows));

    const result = await getUpcomingSessions('viewer');

    expect(fetchSessions).toHaveBeenCalledTimes(2);
    const participantQuery = new URL(String(fetchSessions.mock.calls[0]?.[0]));
    expect(participantQuery.pathname).toBe('/rest/v1/session_participants');
    expect(participantQuery.searchParams.get('select')).toBe('session_id');
    expect(participantQuery.searchParams.get('user_id')).toBe('eq.viewer');
    expect(participantQuery.searchParams.get('participant_status')).toBe(
      'neq.WITHDRAWN',
    );

    const [url, request] = fetchSessions.mock.calls[1] ?? [];
    const { pathname, searchParams } = new URL(String(url));
    expect(pathname).toBe('/rest/v1/game_sessions');
    expect(searchParams.get('schedule_date')).toBe('gte.2026-11-30');
    expect(searchParams.getAll('session_phase')).toEqual([
      'neq.COMPLETED',
      'neq.CANCELLED',
    ]);
    expect(searchParams.get('or')).toBe(
      '(created_by_id.eq.viewer,keeper_id.eq.viewer,game_session_id.in.(participant-only,also-participant))',
    );
    expect(searchParams.get('order')).toBe(
      'schedule_date.asc,game_session_id.asc',
    );
    expect(searchParams.get('limit')).toBe('4');
    const prefer = new Headers(request?.headers).get('prefer') ?? '';
    expect(prefer).not.toContain('count=');
    expect(result).toMatchObject({
      success: true,
      data: [
        { gameSessionId: 'organizer-only', participants: [] },
        { gameSessionId: 'keeper-only', participants: [] },
        {
          gameSessionId: 'participant-only',
          participants: [{ userId: 'viewer' }, { userId: 'other-player' }],
        },
        { gameSessionId: 'also-participant' },
      ],
    });
  });

  it('参加IDが空でも主催・担当のセッションを取得する', async () => {
    const fetchSessions = mockDbFetch()
      .mockResolvedValueOnce(Response.json([]))
      .mockResolvedValueOnce(Response.json([{ game_session_id: 'hosted' }]));

    const result = await getUpcomingSessions('viewer', '2026-11-30');

    const query = new URL(String(fetchSessions.mock.calls[1]?.[0]));
    expect(query.searchParams.get('or')).toBe(
      '(created_by_id.eq.viewer,keeper_id.eq.viewer)',
    );
    expect(result).toEqual({
      success: true,
      data: [{ gameSessionId: 'hosted' }],
    });
  });

  it('参加IDの取得に失敗した場合はエラーを返す', async () => {
    const fetchSessions = mockDbFetch().mockResolvedValueOnce(
      Response.json({ message: '参加IDの取得失敗' }, { status: 403 }),
    );

    const result = await getUpcomingSessions('viewer', '2026-11-30');

    expect(fetchSessions).toHaveBeenCalledTimes(1);
    expect(result).toEqual({
      success: false,
      error: new Error('参加IDの取得失敗'),
    });
  });
});

describe('mergeAndSortActivities', () => {
  it('空の配列を渡すと空の結果を返す', () => {
    const result = mergeAndSortActivities([]);
    expect(result).toEqual([]);
  });

  it('最大5件に制限される', () => {
    const items: ActivityItem[] = Array.from({ length: 8 }, (_, i) => ({
      id: `item-${i}`,
      type: 'scenario_updated' as const,
      description: `テスト${i}`,
      actorName: '',
      targetName: `シナリオ${i}`,
      timestamp: new Date(2026, 0, i + 1).toISOString(),
    }));
    const result = mergeAndSortActivities(items);
    expect(result).toHaveLength(5);
  });

  it('timestamp降順でソートされる', () => {
    const items: ActivityItem[] = [
      {
        id: 'old',
        type: 'scenario_updated',
        description: '古い',
        actorName: '',
        targetName: 'シナリオA',
        timestamp: '2026-01-01T00:00:00Z',
      },
      {
        id: 'new',
        type: 'participant_joined',
        description: '新しい',
        actorName: 'ユーザー',
        targetName: 'セッションB',
        timestamp: '2026-01-10T00:00:00Z',
      },
      {
        id: 'mid',
        type: 'session_completed',
        description: '中間',
        actorName: '',
        targetName: 'セッションC',
        timestamp: '2026-01-05T00:00:00Z',
      },
    ];
    const result = mergeAndSortActivities(items);
    expect(result.map((r) => r.id)).toEqual(['new', 'mid', 'old']);
  });

  it('5件を超える場合に最新の5件が選ばれる', () => {
    const items: ActivityItem[] = Array.from({ length: 8 }, (_, i) => ({
      id: `item-${i}`,
      type: 'scenario_updated' as const,
      description: `テスト${i}`,
      actorName: '',
      targetName: `シナリオ${i}`,
      timestamp: new Date(2026, 0, i + 1).toISOString(),
    }));
    const result = mergeAndSortActivities(items);
    // 最新5件（1/8, 1/7, 1/6, 1/5, 1/4）が降順で返る
    expect(result.map((r) => r.id)).toEqual([
      'item-7',
      'item-6',
      'item-5',
      'item-4',
      'item-3',
    ]);
  });

  it('同一timestampの場合に入力順序が保持される（安定ソート）', () => {
    const sameTime = '2026-01-15T12:00:00Z';
    const items: ActivityItem[] = [
      {
        id: 'joined',
        type: 'participant_joined',
        description: '参加',
        actorName: 'A',
        targetName: 'セッション',
        timestamp: sameTime,
      },
      {
        id: 'updated',
        type: 'scenario_updated',
        description: '更新',
        actorName: '',
        targetName: 'シナリオ',
        timestamp: sameTime,
      },
      {
        id: 'completed',
        type: 'session_completed',
        description: '完了',
        actorName: '',
        targetName: 'セッション',
        timestamp: sameTime,
      },
    ];
    const result = mergeAndSortActivities(items);
    expect(result.map((r) => r.id)).toEqual(['joined', 'updated', 'completed']);
  });

  it('5件以下の場合はそのまま全件返す', () => {
    const items: ActivityItem[] = [
      {
        id: 'only',
        type: 'review_created',
        description: 'レビュー',
        actorName: 'B',
        targetName: 'シナリオ',
        timestamp: '2026-02-01T00:00:00Z',
      },
    ];
    const result = mergeAndSortActivities(items);
    expect(result).toHaveLength(1);
    expect(result[0]?.id).toBe('only');
  });
});
