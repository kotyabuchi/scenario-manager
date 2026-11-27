'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQueryStates } from 'nuqs';

import { countActiveFilters, getFilterOptionPatch } from './filterSelection';

import {
  DEFAULT_FILTER,
  type FilterParams,
  filterParsers,
} from '@/app/(main)/scenarios/searchParams';

import type { FilterOptionGroup, FilterOptionState } from './interface';

type FilterDraftOptions = {
  onCommit?: (next: FilterParams) => void;
};

/**
 * ドラフト式フィルター状態管理フック
 * - ユーザー操作はドラフト（ローカル state）に即座に反映
 * - 「検索」ボタンで commit() → 確定条件を呼び出し元に渡して URL に一括反映
 * - ブラウザ戻る/進むで URL が変わった場合、ドラフトも同期
 */
export const useFilterDraft = ({ onCommit }: FilterDraftOptions = {}) => {
  // 確定状態（URL と同期）
  const [committed, setCommitted] = useQueryStates(filterParsers, {
    history: 'push',
    scroll: false,
    shallow: true,
  });

  // ドラフト状態（ローカルのみ）
  const [draft, setDraft] = useState<FilterParams>(committed);

  // URL 変更時にドラフトを同期（ブラウザ戻る/進む対応）。
  useEffect(() => {
    setDraft(committed);
  }, [committed]);

  // --- ドラフト操作（ローカルのみ） ---

  const setOption = useCallback(
    (group: FilterOptionGroup, id: string, state: FilterOptionState) => {
      setDraft((prev) => ({
        ...prev,
        ...getFilterOptionPatch(prev, group, id, state),
      }));
    },
    [],
  );

  const setCategory = useCallback((category: FilterParams['is']) => {
    setDraft((prev) => ({
      ...prev,
      is: category,
      notIs: prev.notIs.filter((value) => value !== category),
    }));
  }, []);

  const setPlayerRange = useCallback(
    (min: number | null, max: number | null) => {
      setDraft((prev) => ({ ...prev, minPlayer: min, maxPlayer: max }));
    },
    [],
  );

  const setPlaytimeRange = useCallback(
    (min: number | null, max: number | null) => {
      setDraft((prev) => ({ ...prev, minPlaytime: min, maxPlaytime: max }));
    },
    [],
  );

  const clearAll = useCallback(() => {
    setDraft({ ...DEFAULT_FILTER });
  }, []);

  // --- 確定操作 ---

  const commit = useCallback(() => {
    onCommit?.(draft);
    setCommitted(draft);
  }, [draft, onCommit, setCommitted]);

  /**
   * 確定済みの条件に差分を当てて即座に確定する（適用中の条件チップを外す等）。
   * 絞り込みパネルで編集中の未確定の条件は破棄する。
   */
  const commitWith = useCallback(
    (patch: Partial<FilterParams>) => {
      const next: FilterParams = { ...committed, ...patch };
      setDraft(next);
      onCommit?.(next);
      setCommitted(next);
    },
    [committed, onCommit, setCommitted],
  );

  /** 未確定のドラフトを捨て、確定済みの条件に戻す（絞り込みパネルを適用せず閉じたとき） */
  const revert = useCallback(() => {
    setDraft(committed);
  }, [committed]);

  // --- 算出値 ---

  const isDirty = useMemo(() => {
    return (
      JSON.stringify([...draft.notSystems].sort()) !==
        JSON.stringify([...committed.notSystems].sort()) ||
      JSON.stringify([...draft.notTags].sort()) !==
        JSON.stringify([...committed.notTags].sort()) ||
      JSON.stringify([...draft.notAuthor].sort()) !==
        JSON.stringify([...committed.notAuthor].sort()) ||
      JSON.stringify([...draft.notQ].sort()) !==
        JSON.stringify([...committed.notQ].sort()) ||
      JSON.stringify([...draft.notIs].sort()) !==
        JSON.stringify([...committed.notIs].sort()) ||
      JSON.stringify([...draft.systems].sort()) !==
        JSON.stringify([...committed.systems].sort()) ||
      JSON.stringify([...draft.tags].sort()) !==
        JSON.stringify([...committed.tags].sort()) ||
      draft.minPlayer !== committed.minPlayer ||
      draft.maxPlayer !== committed.maxPlayer ||
      draft.minPlaytime !== committed.minPlaytime ||
      draft.maxPlaytime !== committed.maxPlaytime ||
      draft.q !== committed.q ||
      draft.author !== committed.author ||
      draft.is !== committed.is ||
      JSON.stringify([...draft.unmatched].sort()) !==
        JSON.stringify([...committed.unmatched].sort())
    );
  }, [draft, committed]);

  return {
    // FilterPanel 互換インターフェース
    mode: 'draft' as const,
    params: draft,
    activeFilterCount: countActiveFilters(draft),
    setOption,
    setCategory,
    setPlayerRange,
    setPlaytimeRange,
    clearAll,
    // ドラフト固有
    draft,
    committed,
    commit,
    commitWith,
    revert,
    isDirty,
  };
};

export type UseFilterDraftReturn = ReturnType<typeof useFilterDraft>;
