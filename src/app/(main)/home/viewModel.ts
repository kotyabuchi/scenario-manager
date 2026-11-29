import {
  getDashboardUser,
  getNewScenarios,
  getRecentActivity,
  getSessionDatesForRange,
  getUpcomingSessions,
} from './adapter';
import { getHomeCalendarRange, getHomeDate } from './date';

import {
  formatSessionDateLong,
  toSessionSchedule,
} from '@/lib/sessionSchedule';
import { createClient } from '@/lib/supabase/server';

import type { UpcomingSession } from './interface';

const millisecondsPerDay = 24 * 60 * 60 * 1000;

/** 確定日程を優先し、日付だけの旧データは同日の候補時刻で補う。 */
export const getNextSessionView = (
  session:
    | Pick<
        UpcomingSession,
        'gameSessionId' | 'sessionName' | 'scheduleDate' | 'scheduledAt'
      >
    | undefined,
  today: string,
) => {
  if (!session) return null;
  const [schedule] = toSessionSchedule([], session.scheduleDate);
  if (!schedule) return null;

  let startTime = schedule.startTime;
  if (!startTime && session.scheduledAt) {
    // 旧形式の scheduledAt はタイムゾーンを省略した UTC。
    const instant = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(session.scheduledAt)
      ? session.scheduledAt
      : `${session.scheduledAt}Z`;
    const [candidate] = toSessionSchedule([], instant);
    if (candidate?.date === schedule.date) startTime = candidate.startTime;
  }

  const dateLabel = formatSessionDateLong(schedule.date);
  return {
    gameSessionId: session.gameSessionId,
    sessionName: session.sessionName,
    daysUntil:
      (Date.parse(schedule.date) - Date.parse(today)) / millisecondsPerDay,
    dateTime: startTime ? `${schedule.date}T${startTime}+09:00` : schedule.date,
    dateLabel: startTime ? `${dateLabel} ${startTime}〜` : dateLabel,
  };
};

/** ログイン状態を解決し、同じ JST の日付でホームのデータを取得する。 */
export const getHomeViewModel = async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { kind: 'guest' } as const;

  const dbUser = await getDashboardUser(user.id);
  if (!dbUser.success) return { kind: 'unavailable' } as const;

  const { userId, nickname } = dbUser.data;
  const today = getHomeDate();
  const { startDate, endDateExclusive } = getHomeCalendarRange(today);
  const [upcoming, scenarios, activity, calendar] = await Promise.all([
    getUpcomingSessions(userId, today),
    getNewScenarios(),
    getRecentActivity(userId),
    getSessionDatesForRange(userId, startDate, endDateExclusive),
  ]);

  const sessions = upcoming.success ? upcoming.data : [];

  return {
    kind: 'dashboard' as const,
    data: {
      userName: nickname,
      today,
      todayLabel: formatSessionDateLong(today),
      sessions,
      nextSession: getNextSessionView(sessions[0], today),
      scenarios: scenarios.success ? scenarios.data : [],
      activities: activity.success ? activity.data : [],
      calendarDates: calendar.success ? calendar.data : [],
    },
  };
};

export type HomeDashboardData = Extract<
  Awaited<ReturnType<typeof getHomeViewModel>>,
  { kind: 'dashboard' }
>['data'];
