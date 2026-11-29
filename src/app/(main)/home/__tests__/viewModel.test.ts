import { describe, expect, it, vi } from 'vitest';

import { getNextSessionView } from '../viewModel';

vi.mock('@/lib/supabase/server', () => ({}));

const session = {
  gameSessionId: 'session-1',
  sessionName: '定例卓',
  scheduleDate: '2026-12-01',
  scheduledAt: '2026-11-30T15:30:00',
};

describe('getNextSessionView', () => {
  it('日付だけの日程を、同日のJSTに当たる旧形式のUTC時刻で補う', () => {
    expect(getNextSessionView(session, '2026-11-30')).toEqual({
      gameSessionId: 'session-1',
      sessionName: '定例卓',
      daysUntil: 1,
      dateTime: '2026-12-01T00:30+09:00',
      dateLabel: '12月1日（火） 00:30〜',
    });
  });

  it('当日の確定時刻を候補時刻より優先する', () => {
    const confirmed = { ...session, scheduleDate: '2026-12-01T19:00:00' };
    expect(getNextSessionView(confirmed, '2026-12-01')).toMatchObject({
      daysUntil: 0,
      dateTime: '2026-12-01T19:00+09:00',
    });
  });

  it('候補時刻のJST日付が異なる場合は日付だけを返す', () => {
    const past = { ...session, scheduledAt: '2026-11-30T13:00:00Z' };
    expect(getNextSessionView(past, '2026-12-02')).toMatchObject({
      daysUntil: -1,
      dateTime: '2026-12-01',
      dateLabel: '12月1日（火）',
    });
  });
});
