export const UPCOMING_GROUPS = [
  'all',
  'scheduled',
  'adjusting',
  'recruiting',
] as const;

export const UPCOMING_LIST_GROUPS = [
  ...UPCOMING_GROUPS,
  'unscheduled',
] as const;

type UpcomingListGroup = (typeof UPCOMING_LIST_GROUPS)[number];

/** 一覧と詳細で、URL の条件から同じグループを表示する。 */
export const getUpcomingGroupVisibility = (
  group: (typeof UPCOMING_GROUPS)[number],
) =>
  ({
    showScheduled: group === 'all' || group === 'scheduled',
    unscheduledGroup:
      group === 'scheduled' ? null : group === 'all' ? 'unscheduled' : group,
  }) as const;

export const getUpcomingSectionTitle = (
  group: Exclude<UpcomingListGroup, 'all'>,
) => (group === 'scheduled' ? '参加予定' : '日程調整・募集中');

export type { UpcomingListGroup };
