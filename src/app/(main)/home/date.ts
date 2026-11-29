const jstDate = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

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
