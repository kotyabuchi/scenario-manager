import { isNil } from 'ramda';

import { formatUnmatchedTarget } from '../../searchQuery';

import { formatPlayerCount } from '@/lib/formatters';

import type { SystemItem, TagItem } from '@/components/blocks/FilterPanel';
import type { FilterParams, ScenarioCategory } from '../../searchParams';

const CATEGORY_LABELS: Record<ScenarioCategory, string> = {
  fav: 'お気に入り',
  played: 'プレイ済み',
  unplayed: '未プレイ',
};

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

/** 見つからない検索指定のチップ名。「見つかりません」は検索欄の下のメッセージで伝える */
const formatUnmatchedLabel = (unmatched: string): string =>
  formatUnmatchedTarget(unmatched) ?? unmatched;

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

  const authorChips: ActiveFilterChip[] =
    committed.author === ''
      ? []
      : [
          {
            key: 'author',
            label: `作者：${committed.author}`,
            patch: { author: '' },
          },
        ];

  const categoryChips: ActiveFilterChip[] = isNil(committed.is)
    ? []
    : [
        {
          key: 'category',
          label: CATEGORY_LABELS[committed.is],
          patch: { is: null },
        },
      ];

  const unmatchedChips: ActiveFilterChip[] = committed.unmatched.map(
    (unmatched, index) => ({
      key: `unmatched:${index}:${unmatched}`,
      label: formatUnmatchedLabel(unmatched),
      patch: {
        unmatched: committed.unmatched.filter(
          (_value, currentIndex) => currentIndex !== index,
        ),
      },
    }),
  );

  return [
    ...systemChips,
    ...tagChips,
    ...playerChips,
    ...playtimeChips,
    ...authorChips,
    ...categoryChips,
    ...unmatchedChips,
  ];
};
