import { describe, expect, it } from 'vitest';

import {
  formatSessionDate,
  formatSessionTime,
  toSessionSchedule,
} from '../sessionSchedule';

describe('セッション日程表示', () => {
  it('絶対時刻をJSTに変換し、日跨ぎを表示する', () => {
    const rows = toSessionSchedule(
      [{ startAt: '2026-11-01T14:00:00Z', endAt: '2026-11-01T16:00:00Z' }],
      null,
    );
    expect(rows).toEqual([
      {
        date: '2026-11-01',
        startTime: '23:00',
        endTime: '01:00',
        endDate: '2026-11-02',
      },
    ]);
    expect(formatSessionDate(rows[0]?.date ?? '')).toBe('11/1(日)');
    expect(rows.map(formatSessionTime)).toEqual(['23:00〜11/2(月) 01:00']);
  });
  it('summaryのoffsetなし時刻をそのまま保つ', () => {
    expect(toSessionSchedule([], '2026-11-03T20:00:00')).toEqual([
      { date: '2026-11-03', startTime: '20:00', endTime: null, endDate: null },
    ]);
    expect(toSessionSchedule([], '2026-11-03T11:00:00Z')[0]?.startTime).toBe(
      '20:00',
    );
    expect(toSessionSchedule([], 'invalid')).toEqual([]);
    expect(toSessionSchedule([], '2026-02-30T20:00:00Z')).toEqual([]);
    expect(toSessionSchedule([], '2026-11-03T20:00:99')).toEqual([]);
    expect(toSessionSchedule([], null)).toEqual([]);
  });
  it('片側なしと日付のみを表現する', () => {
    const base = { date: '2026-11-01', endDate: null };
    expect(
      formatSessionTime({ ...base, startTime: '20:00', endTime: '23:00' }),
    ).toBe('20:00〜23:00');
    expect(
      formatSessionTime({ ...base, startTime: '20:00', endTime: null }),
    ).toBe('20:00〜');
    expect(
      formatSessionTime({ ...base, startTime: null, endTime: '18:00' }),
    ).toBe('〜18:00');
    expect(formatSessionTime({ ...base, startTime: null, endTime: null })).toBe(
      '',
    );
  });
});
