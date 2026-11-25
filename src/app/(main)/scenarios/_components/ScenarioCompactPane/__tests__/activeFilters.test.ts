import { describe, expect, it } from 'vitest';

import { getActiveFilterChips } from '../activeFilters';

import type { FilterParams } from '../../../searchParams';

const empty: FilterParams = {
  systems: [],
  tags: [],
  minPlayer: null,
  maxPlayer: null,
  minPlaytime: null,
  maxPlaytime: null,
  q: '',
  author: '',
  is: null,
  unmatched: [],
};

const systems = [
  { systemId: 'coc7', name: 'クトゥルフ神話TRPG' },
  { systemId: 'emo', name: 'エモクロアTRPG' },
];
const tags = [{ tagId: 't1', name: 'クローズド' }];

describe('getActiveFilterChips', () => {
  it('条件がなければチップを作らない（キーワードもチップにしない）', () => {
    expect(getActiveFilterChips({ ...empty, q: '海' }, systems, tags)).toEqual(
      [],
    );
  });

  it('システム・タグ・人数・時間の順に表示名のチップを作る', () => {
    const chips = getActiveFilterChips(
      {
        ...empty,
        systems: ['coc7', 'emo'],
        tags: ['t1'],
        minPlayer: 2,
        maxPlayer: 4,
        minPlaytime: 3,
        maxPlaytime: 6,
      },
      systems,
      tags,
    );
    expect(chips.map((chip) => chip.label)).toEqual([
      'クトゥルフ神話TRPG',
      'エモクロアTRPG',
      'クローズド',
      '2〜4人',
      '3〜6時間',
    ]);
  });

  it('片側だけの範囲も読める表記にする', () => {
    const chips = getActiveFilterChips(
      { ...empty, minPlayer: 3, maxPlaytime: 2 },
      systems,
      tags,
    );
    expect(chips.map((chip) => chip.label)).toEqual(['3人〜', '〜2時間']);
  });

  it('チップの patch はその条件だけを外す', () => {
    const chips = getActiveFilterChips(
      { ...empty, systems: ['coc7', 'emo'], minPlayer: 2, maxPlayer: 4 },
      systems,
      tags,
    );
    expect(chips[0]?.patch).toEqual({ systems: ['emo'] });
    expect(chips[2]?.patch).toEqual({ minPlayer: null, maxPlayer: null });
  });

  it('一覧にないIDはIDのまま表示する', () => {
    const chips = getActiveFilterChips(
      { ...empty, systems: ['unknown'] },
      systems,
      tags,
    );
    expect(chips[0]?.label).toBe('unknown');
  });
});
