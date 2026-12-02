'use client';

import { useQueryState } from 'nuqs';
import { isNil } from 'ramda';

import { upcomingSearchParamsParsers } from '../../searchParams';
import { UPCOMING_GROUP_LABELS, UPCOMING_GROUPS } from '../../upcomingGroups';

import { RadioGroup } from '@/components/elements/radio-group';

type SessionGroupFilterProps = {
  counts?: Record<(typeof UPCOMING_GROUPS)[number], number | undefined>;
};

/** 一覧と詳細で同じセッショングループを URL に反映する。 */
export const SessionGroupFilter = ({ counts }: SessionGroupFilterProps) => {
  const [group, setGroup] = useQueryState(
    'group',
    upcomingSearchParamsParsers.group.withOptions({
      history: 'push',
      scroll: false,
      shallow: true,
    }),
  );

  return (
    <RadioGroup
      variant="list"
      orientation="vertical"
      aria-label="表示の切り替え"
      name="session-group"
      items={UPCOMING_GROUPS.map((value) => {
        const label = UPCOMING_GROUP_LABELS[value];
        const count = counts?.[value];
        return isNil(count)
          ? { value, label }
          : { value, label, count: { value: count, unit: '件' } };
      })}
      value={group}
      onValueChange={({ value }) => {
        const next = UPCOMING_GROUPS.find((option) => option === value);
        if (!isNil(next)) void setGroup(next);
      }}
    />
  );
};

export type { SessionGroupFilterProps };
