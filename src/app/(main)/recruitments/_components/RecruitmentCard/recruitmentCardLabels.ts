import { isNil } from 'ramda';

import { toSessionSchedule } from '@/lib/sessionSchedule';

import type { PublicSession } from '../../../sessions/interface';

const weekdayFormatter = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'UTC',
  weekday: 'short',
});

/** 空き状況と、空席がある場合に添える定員を返す。 */
export const formatSeatLabel = (
  remainingSeatCount: PublicSession['remainingSeatCount'],
  maxPlayer: PublicSession['maxPlayer'],
) => {
  if (isNil(maxPlayer) || maxPlayer <= 0) return { status: '定員なし' };
  if (isNil(remainingSeatCount)) return { status: `定員 ${maxPlayer}人` };
  if (remainingSeatCount <= 0) return { status: '満席' };
  return {
    status: `残り${remainingSeatCount}席`,
    capacity: `/ ${maxPlayer}人`,
  };
};

/** 最初の確定ブロックを優先し、カードに表示する開催日を日本時間で返す。 */
export const formatDateBlock = (
  scheduleTimeBlocks: PublicSession['scheduleTimeBlocks'],
  scheduleDate: PublicSession['scheduleDate'],
) => {
  const [schedule] = toSessionSchedule(
    scheduleTimeBlocks?.slice(0, 1) ?? [],
    scheduleDate,
  );
  if (isNil(schedule)) return null;

  const date = new Date(`${schedule.date}T00:00:00Z`);
  return {
    dateTime: schedule.date,
    month: `${date.getUTCMonth() + 1}月`,
    day: String(date.getUTCDate()),
    weekday: weekdayFormatter.format(date),
  };
};
