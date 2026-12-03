import { isNil } from 'ramda';

import { toSessionSchedule } from '@/lib/sessionSchedule';

import type { PublicSession } from '@/app/(main)/sessions/interface';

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
export const getRecruitmentDate = (
  scheduleTimeBlocks: PublicSession['scheduleTimeBlocks'],
  scheduleDate: PublicSession['scheduleDate'],
) => {
  const [schedule] = toSessionSchedule(
    scheduleTimeBlocks?.slice(0, 1) ?? [],
    scheduleDate,
  );
  return schedule?.date ?? null;
};
