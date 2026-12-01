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

export type { UpcomingListGroup };
