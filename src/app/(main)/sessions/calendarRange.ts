const DAY_MS = 86_400_000;
const JST_OFFSET_MS = 9 * 3_600_000;

/** カレンダー6行のwall-clock日付境界とUTCの半開区間を作る。 */
export const getCalendarRange = (year: number, month: number) => {
  const first = new Date(Date.UTC(year, month - 1, 1));
  const start = first.getTime() - first.getUTCDay() * DAY_MS;
  const end = start + 42 * DAY_MS;
  return {
    wallStart: new Date(start).toISOString().slice(0, 10),
    wallEnd: new Date(end).toISOString().slice(0, 10),
    instantStart: new Date(start - JST_OFFSET_MS).toISOString(),
    instantEnd: new Date(end - JST_OFFSET_MS).toISOString(),
  };
};

/** 半開区間と重なるJST日を列挙する。終了が00:00の日を含めない。 */
export const getCalendarBlockDays = (
  startAt: string,
  endAt: string,
  rangeStart: string,
  rangeEnd: string,
): string[] => {
  const start = Math.max(Date.parse(startAt), Date.parse(rangeStart));
  const end = Math.min(Date.parse(endAt), Date.parse(rangeEnd));
  if (!Number.isFinite(start) || !Number.isFinite(end) || start >= end)
    return [];
  const days: string[] = [];
  for (
    let day = Math.floor((start + JST_OFFSET_MS) / DAY_MS);
    day <= Math.floor((end - 1 + JST_OFFSET_MS) / DAY_MS);
    day++
  ) {
    days.push(new Date(day * DAY_MS).toISOString().slice(0, 10));
  }
  return days;
};
