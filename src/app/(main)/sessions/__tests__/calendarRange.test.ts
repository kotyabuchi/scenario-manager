import { describe, expect, it } from 'vitest';

import { getCalendarBlockDays, getCalendarRange } from '../calendarRange';

describe('カレンダー期間', () => {
  it('月曜から始まる42日間をJST境界で返す', () => {
    expect(getCalendarRange(2026, 11)).toEqual({
      wallStart: '2026-10-26',
      wallEnd: '2026-12-07',
      instantStart: '2026-10-25T15:00:00.000Z',
      instantEnd: '2026-12-06T15:00:00.000Z',
    });
  });
  it('範囲外の開始と日跨ぎ、終了00:00を扱う', () => {
    const { instantStart, instantEnd } = getCalendarRange(2026, 11);
    expect(
      getCalendarBlockDays(
        '2026-10-25T14:00:00Z',
        '2026-10-27T15:00:00Z',
        instantStart,
        instantEnd,
      ),
    ).toEqual(['2026-10-26', '2026-10-27']);
    expect(
      getCalendarBlockDays(
        instantEnd,
        '2026-12-06T16:00:00Z',
        instantStart,
        instantEnd,
      ),
    ).toEqual([]);
  });
});
