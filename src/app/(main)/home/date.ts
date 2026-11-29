import { toSessionSchedule } from '@/lib/sessionSchedule';

import type { GameScheduleTimeBlockRow, GameSessionRow } from '@/db/helpers';
import type { SessionScheduleRow } from '@/lib/sessionSchedule';

const jstDate = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** タイムゾーンなしで保存された旧タイムスタンプは UTC として扱う。 */
export const withUtcOffsetFallback = (timestamp: string) =>
  /(?:Z|[+-]\d{2}:?\d{2})$/i.test(timestamp) ? timestamp : `${timestamp}Z`;

/** サーバーのタイムゾーンに関係なく、JST の日付を YYYY-MM-DD で返す。 */
export const getHomeDate = (now = new Date()): string => {
  const parts = Object.fromEntries(
    jstDate.formatToParts(now).map(({ type, value }) => [type, value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
};

/** カレンダーに渡す当月と前後 1 か月の範囲を返す。 */
export const getHomeCalendarRange = (today: string) => {
  const date = new Date(today);
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  return {
    startDate: new Date(Date.UTC(year, month - 1, 1))
      .toISOString()
      .slice(0, 10),
    endDateExclusive: new Date(Date.UTC(year, month + 2, 1))
      .toISOString()
      .slice(0, 10),
  };
};

const sessionDateParts = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo',
  month: 'long',
  day: 'numeric',
  weekday: 'short',
});

/** 正規化済みの日付を、日程カードの日付欄に使う。 */
export const getHomeSessionDateParts = (date: string) =>
  Object.fromEntries(
    sessionDateParts
      .formatToParts(new Date(`${date}T00:00:00+09:00`))
      .map(({ type, value }) => [type, value]),
  );

/** 同じJST日付では開始時刻順に並べ、時刻未定を最後に置く。 */
export const compareSessionSchedules = (
  left: SessionScheduleRow,
  right: SessionScheduleRow,
) => {
  const byDate = left.date.localeCompare(right.date);
  if (byDate || left.startTime === right.startTime) return byDate;
  if (!left.startTime) return 1;
  if (!right.startTime) return -1;
  return left.startTime.localeCompare(right.startTime);
};

/** JSTの今日以降で最初の確定日程を選び、確定枠のない旧データは日程の要約から補う。 */
export const getUpcomingSessionSchedule = (
  scheduleDate: GameSessionRow['scheduleDate'],
  scheduledAt: GameSessionRow['scheduledAt'],
  blocks: Pick<GameScheduleTimeBlockRow, 'startAt' | 'endAt'>[],
  today: string,
) => {
  if (blocks.length > 0) {
    return (
      toSessionSchedule(blocks, null)
        .filter(({ date }) => date >= today)
        .sort(compareSessionSchedules)[0] ?? null
    );
  }
  const [schedule] = toSessionSchedule([], scheduleDate);
  if (!schedule || schedule.date < today) return null;
  if (schedule.startTime || !scheduledAt) return schedule;

  const [candidate] = toSessionSchedule([], withUtcOffsetFallback(scheduledAt));
  return candidate?.date === schedule.date ? candidate : schedule;
};
