import { beforeEach, describe, expect, it, vi } from 'vitest';

const mock = vi.hoisted(() => ({
  createDbClient: vi.fn(),
  createClient: vi.fn(),
}));
vi.mock('@/lib/supabase/server', () => mock);

import { getHistorySessions, getUpcomingSessions } from '../adapter';

type Row = Record<string, unknown>;
const calls: {
  table: string;
  orders: string[];
  group: string | null;
  range: [number, number] | null;
}[] = [];
let participants: Row[] = [];
let sessions: Row[] = [];
class Query {
  table: string;
  orders: string[] = [];
  group: string | null = null;
  page: [number, number] | null = null;
  head = false;
  ids: string[] | null = null;
  selection = '';
  constructor(table: string) {
    this.table = table;
  }
  select(columns: string, options?: { head?: boolean }) {
    this.selection = columns;
    this.head = options?.head ?? false;
    return this;
  }
  eq() {
    return this;
  }
  neq() {
    return this;
  }
  or() {
    return this;
  }
  in(column: string, values: string[]) {
    if (column === 'game_session_id') this.ids = values;
    return this;
  }
  not(column: string) {
    if (column === 'schedule_date') this.group = 'scheduled';
    return this;
  }
  is(column: string) {
    if (column === 'schedule_date') this.group = 'unscheduled';
    return this;
  }
  order(column: string) {
    this.orders.push(column);
    return this;
  }
  range(start: number, end: number) {
    this.page = [start, end];
    return this;
  }
  limit() {
    return this;
  }
  // biome-ignore lint/suspicious/noThenProperty: SupabaseクエリのPromiseLikeを再現するため
  then<TResult1 = unknown, TResult2 = never>(
    resolve?:
      | ((value: {
          data: Row[];
          error: null;
          count: number | null;
        }) => TResult1 | PromiseLike<TResult1>)
      | null,
    reject?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): Promise<TResult1 | TResult2> {
    calls.push({
      table: this.table,
      orders: this.orders,
      group: this.group,
      range: this.page,
    });
    let rows =
      this.table === 'session_participants'
        ? participants
        : this.table === 'game_sessions'
          ? sessions
          : [];
    if (this.table === 'game_sessions' && !this.ids)
      rows = rows.filter((row) => row.created_by_id === 'owner');
    if (this.ids)
      rows = rows.filter((row) =>
        this.ids?.includes(String(row.game_session_id)),
      );
    if (this.group === 'scheduled')
      rows = rows.filter((row) => row.schedule_date !== null);
    if (this.group === 'unscheduled')
      rows = rows.filter((row) => row.schedule_date === null);
    if (
      this.selection.includes('pending_applications:') ||
      this.selection.includes('submission:')
    ) {
      rows = [];
    }
    const count = rows.length;
    if (this.page) rows = rows.slice(this.page[0], this.page[1] + 1);
    return Promise.resolve({
      data: this.head ? [] : rows,
      error: null,
      count: this.head ? count : null,
    }).then(resolve, reject);
  }
}
const db = { from: (table: string) => new Query(table) };

beforeEach(() => {
  calls.length = 0;
  participants = [
    {
      session_id: 'both',
      participant_type: 'PLAYER',
      participant_status: 'CONFIRMED',
    },
  ];
  sessions = [
    {
      game_session_id: 'host',
      created_by_id: 'owner',
      schedule_date: null,
      scenario_id: null,
      participants: [],
      scenario: null,
    },
    {
      game_session_id: 'both',
      created_by_id: 'owner',
      schedule_date: '2026-11-01T20:00:00',
      scenario_id: null,
      participants: [],
      scenario: null,
    },
  ];
  mock.createDbClient.mockResolvedValue(db);
});

describe('セッション取得のスコープ', () => {
  it('主催のみも含み、日程なしをDBで独立ページングする', async () => {
    const result = await getUpcomingSessions(
      'owner',
      'date_asc',
      20,
      0,
      'unscheduled',
    );
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(
      result.data.sessions.map((session) => [
        session.gameSessionId,
        session.myRole,
        session.isHost,
      ]),
    ).toEqual([['host', null, true]]);
    expect(
      calls
        .filter(
          (call) =>
            call.table === 'game_sessions' && call.group === 'unscheduled',
        )
        .every(
          (call) =>
            call.orders.length === 0 ||
            call.orders.join(',') === 'created_at,game_session_id',
        ),
    ).toBe(true);
  });
  it('主催兼PLAYERは履歴のPLAYERフィルターにも含まれる', async () => {
    const result = await getHistorySessions('owner', ['player']);
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(
      result.data.sessions.map((session) => [
        session.gameSessionId,
        session.myRole,
        session.isHost,
      ]),
    ).toEqual([['both', 'PLAYER', true]]);
    expect(
      calls.some(
        (call) =>
          call.orders.join(',') === 'schedule_date,created_at,game_session_id',
      ),
    ).toBe(true);
  });
});
