'use client';

import { isNil } from 'ramda';

import { RadioGroup } from '@/components/elements/radio-group';

import type { MouseEventHandler } from 'react';
import type { ScenarioCategoryCounts } from '@/app/(main)/scenarios/interface';
import type { ScenarioCategory } from '@/app/(main)/scenarios/searchParams';

type FilterCategoryRadioGroupProps = {
  category: ScenarioCategory | null;
  categoryCounts: ScenarioCategoryCounts;
  onChange: (category: ScenarioCategory | null) => void;
  onRequireLogin?: (() => void) | undefined;
};

const formatLabel = (label: string, count: number | null) =>
  isNil(count) ? label : `${label} ${count}件`;

/** シナリオ分類を1つ選ぶラジオグループ */
export const FilterCategoryRadioGroup = ({
  category,
  categoryCounts,
  onChange,
  onRequireLogin,
}: FilterCategoryRadioGroupProps) => {
  // 未ログインの個人の分類は、クリックを取り消してログインを促す。
  // 取り消せば本物のラジオの checked も変わらないため、値と見た目がずれない
  // （onValueChange で弾くだけだと、値が変わらないため Ark が checked を戻さずに残る）
  const rejectUnavailable: MouseEventHandler = (event) => {
    event.preventDefault();
    onRequireLogin?.();
  };
  const items = [
    {
      label: formatLabel('すべて', categoryCounts.all),
      value: 'all',
    },
    {
      label: formatLabel('お気に入り', categoryCounts.fav),
      value: 'fav',
      onClickCapture: isNil(categoryCounts.fav) ? rejectUnavailable : undefined,
    },
    {
      label: formatLabel('プレイ済み', categoryCounts.played),
      value: 'played',
      onClickCapture: isNil(categoryCounts.played)
        ? rejectUnavailable
        : undefined,
    },
    {
      label: formatLabel('未プレイ', categoryCounts.unplayed),
      value: 'unplayed',
      onClickCapture: isNil(categoryCounts.unplayed)
        ? rejectUnavailable
        : undefined,
    },
  ];

  return (
    <RadioGroup
      aria-label="分類"
      name="scenario-category"
      items={items}
      value={category ?? 'all'}
      onValueChange={({ value }) => {
        if (value === 'all') {
          onChange(null);
          return;
        }
        if (value === 'fav' || value === 'played' || value === 'unplayed') {
          // ログインの案内は rejectUnavailable が出す。ここでは条件を変えないことだけを保証する
          if (isNil(categoryCounts[value])) return;
          onChange(value);
        }
      }}
    />
  );
};

export type { FilterCategoryRadioGroupProps };
