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
  const valid = new Date(`${date}T00:00:00Z`);
  if (
    Number.isNaN(valid.getTime()) ||
    valid.toISOString().slice(0, 10) !== date ||
    Number(hour) > 23 ||
    Number(minute) > 59
  )
    return null;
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
  if (!summary) return [];
  const start = parseInstant(summary) ?? parseWallClock(summary);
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

export const formatSessionDate = (date: string): string => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
  const parsed = new Date(`${date}T00:00:00Z`);
  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== date
  )
    return date;
  const weekday = ['日', '月', '火', '水', '木', '金', '土'][
    parsed.getUTCDay()
  ];
  return `${parsed.getUTCMonth() + 1}/${parsed.getUTCDate()}(${weekday})`;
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
