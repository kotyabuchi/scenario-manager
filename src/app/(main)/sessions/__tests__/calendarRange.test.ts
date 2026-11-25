import { describe, expect, it } from 'vitest';

import { getCalendarBlockDays, getCalendarRange } from '../calendarRange';

describe('カレンダー期間', () => {
  it('前後の埋め草を含む42日をJST境界で返す', () => {
    expect(getCalendarRange(2026, 11)).toEqual({
      wallStart: '2026-11-01',
      wallEnd: '2026-12-13',
      instantStart: '2026-10-31T15:00:00.000Z',
      instantEnd: '2026-12-12T15:00:00.000Z',
    });
  });
  it('範囲外の開始と日跨ぎ、終了00:00を扱う', () => {
    const { instantStart, instantEnd } = getCalendarRange(2026, 11);
    expect(
      getCalendarBlockDays(
        '2026-10-31T14:00:00Z',
        '2026-11-02T15:00:00Z',
        instantStart,
        instantEnd,
      ),
    ).toEqual(['2026-11-01', '2026-11-02']);
    expect(
      getCalendarBlockDays(
        '2026-12-13T00:00:00Z',
        '2026-12-13T01:00:00Z',
        instantStart,
        instantEnd,
      ),
    ).toEqual([]);
  });
});
