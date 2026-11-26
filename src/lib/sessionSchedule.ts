import { isNil } from 'ramda';

import type { GameScheduleTimeBlockRow } from '@/db/helpers';
import type { Database } from '@/db/types';

type Block = GameScheduleTimeBlockRow;
type SummaryDate =
  Database['public']['Tables']['game_sessions']['Row']['schedule_date'];

type SessionScheduleRow = {
  date: string;
  startTime: string | null;
  endTime: string | null;
  endDate: string | null;
};

const jstFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Tokyo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

const parseDate = (date: string): Date | null => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const parsed = new Date(`${date}T00:00:00Z`);
  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== date
  ) {
    return null;
  }
  return parsed;
};

const parseWallClock = (
  value: string,
): { date: string; time: string } | null => {
  const match =
    /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::([0-5]\d)(?:\.\d+)?)?$/.exec(
      value,
    );
  if (!match) return null;
  const [, year, month, day, hour, minute] = match;
  const date = `${year}-${month}-${day}`;
  if (isNil(parseDate(date)) || Number(hour) > 23 || Number(minute) > 59) {
    return null;
  }
  return { date, time: `${hour}:${minute}` };
};

const parseInstant = (value: string): { date: string; time: string } | null => {
  const match = /^(.*?)(Z|[+-]\d{2}:?\d{2})$/i.exec(value);
  if (!match || !parseWallClock(match[1] ?? '')) return null;
  const instant = new Date(value);
  if (Number.isNaN(instant.getTime())) return null;
  const parts = Object.fromEntries(
    jstFormatter
      .formatToParts(instant)
      .map(({ type, value: part }) => [type, part]),
  );
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${parts.hour}:${parts.minute}`,
  };
};

/** RLSで読める確定ブロックを優先し、読めない場合は既存summaryを使う。 */
export const toSessionSchedule = (
  blocks: Pick<Block, 'startAt' | 'endAt'>[],
  summary: SummaryDate,
): SessionScheduleRow[] => {
  const rows = blocks.flatMap(({ startAt, endAt }) => {
    const start = parseInstant(startAt);
    const end = parseInstant(endAt);
    if (!start || !end) return [];
    return [
      {
        date: start.date,
        startTime: start.time,
        endTime: end.time,
        endDate: end.date === start.date ? null : end.date,
      },
    ];
  });
  if (rows.length > 0) return rows;
  if (isNil(summary)) return [];
  const start = parseInstant(summary) ?? parseWallClock(summary);
  if (isNil(start) && !isNil(parseDate(summary))) {
    return [{ date: summary, startTime: null, endTime: null, endDate: null }];
  }
  return start
    ? [
        {
          date: start.date,
          startTime: start.time,
          endTime: null,
          endDate: null,
        },
      ]
    : [];
};

const weekdays = ['日', '月', '火', '水', '木', '金', '土'];

export const formatSessionDate = (date: string): string => {
  const parsed = parseDate(date);
  if (isNil(parsed)) return date;
  const weekday = weekdays[parsed.getUTCDay()];
  return `${parsed.getUTCMonth() + 1}/${parsed.getUTCDate()}(${weekday})`;
};

/** JSTの日付を「12月7日（土）」形式にする。 */
export const formatSessionDateLong = (date: string): string => {
  const parsed = parseDate(date);
  if (isNil(parsed)) return date;
  const weekday = weekdays[parsed.getUTCDay()];
  return `${parsed.getUTCMonth() + 1}月${parsed.getUTCDate()}日（${weekday}）`;
};

export const formatSessionTime = ({
  startTime,
  endTime,
  endDate,
}: SessionScheduleRow): string => {
  if (!startTime && !endTime) return '';
  return `${startTime ?? ''}〜${endDate ? `${formatSessionDate(endDate)} ` : ''}${endTime ?? ''}`;
};

export type { SessionScheduleRow };
