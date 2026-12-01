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
