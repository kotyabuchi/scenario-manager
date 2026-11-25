import { isNil } from 'ramda';

import { formatPlayerCount } from '@/lib/formatters';

import type { SystemItem, TagItem } from '@/components/blocks/FilterPanel';
import type { FilterParams } from '../../searchParams';

/** 適用中の条件チップ1件。`patch` を確定条件に当てるとその条件が外れる */
export type ActiveFilterChip = {
  key: string;
  label: string;
  patch: Partial<FilterParams>;
};

/** プレイ時間（時間単位）の範囲を表示用に整える */
const formatPlaytimeHours = (min: number | null, max: number | null) => {
  if (isNil(min)) return `〜${max}時間`;
  if (isNil(max)) return `${min}時間〜`;
  if (min === max) return `${min}時間`;
  return `${min}〜${max}時間`;
};

/**
 * 確定済みの検索条件から、外せる条件チップの一覧を作る。
 * キーワードは検索欄に表示するためチップにしない。
 */
export const getActiveFilterChips = (
  committed: FilterParams,
  systems: SystemItem[],
  tags: TagItem[],
): ActiveFilterChip[] => {
  const systemChips = committed.systems.map((systemId) => ({
    key: `system:${systemId}`,
    label: systems.find((item) => item.systemId === systemId)?.name ?? systemId,
    patch: {
      systems: committed.systems.filter((value) => value !== systemId),
    },
  }));

  const tagChips = committed.tags.map((tagId) => ({
    key: `tag:${tagId}`,
    label: tags.find((item) => item.tagId === tagId)?.name ?? tagId,
    patch: { tags: committed.tags.filter((value) => value !== tagId) },
  }));

  const hasPlayer = !isNil(committed.minPlayer) || !isNil(committed.maxPlayer);
  const playerChips: ActiveFilterChip[] = hasPlayer
    ? [
        {
          key: 'player',
          label: formatPlayerCount(committed.minPlayer, committed.maxPlayer),
          patch: { minPlayer: null, maxPlayer: null },
        },
      ]
    : [];

  const hasPlaytime =
    !isNil(committed.minPlaytime) || !isNil(committed.maxPlaytime);
  const playtimeChips: ActiveFilterChip[] = hasPlaytime
    ? [
        {
          key: 'playtime',
          label: formatPlaytimeHours(
            committed.minPlaytime,
            committed.maxPlaytime,
          ),
          patch: { minPlaytime: null, maxPlaytime: null },
        },
      ]
    : [];

  return [...systemChips, ...tagChips, ...playerChips, ...playtimeChips];
};
