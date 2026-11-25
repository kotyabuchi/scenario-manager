'use client';

import { useCallback, useMemo, useRef, useTransition } from 'react';
import { useQueryStates } from 'nuqs';
import { isNil } from 'ramda';

import {
  type FilterParams,
  filterParsers,
} from '@/app/(main)/scenarios/searchParams';

export type { FilterParams } from '@/app/(main)/scenarios/searchParams';

/**
 * フィルター状態管理フック（即時適用モード）
 * - URLクエリパラメータと同期
 * - 即時適用（分類・チェック）とdebounce適用（スライダー）をサポート
 */
export const useFilterState = () => {
  const [isPending, startTransition] = useTransition();
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [params, setParams] = useQueryStates(filterParsers, {
    history: 'push',
    scroll: false,
    shallow: false,
    startTransition,
  });

  // 即時適用（チップ選択など）
  const applyFilter = useCallback(
    <K extends keyof FilterParams>(key: K, value: FilterParams[K]) => {
      setParams({ [key]: value });
    },
    [setParams],
  );

  // システム選択の切り替え
  const toggleSystem = useCallback(
    (systemId: string) => {
      const newSystems = params.systems.includes(systemId)
        ? params.systems.filter((s) => s !== systemId)
        : [...params.systems, systemId];
      applyFilter('systems', newSystems);
    },
    [params.systems, applyFilter],
  );

  // タグ選択の切り替え
  const toggleTag = useCallback(
    (tagId: string) => {
      const newTags = params.tags.includes(tagId)
        ? params.tags.filter((t) => t !== tagId)
        : [...params.tags, tagId];
      applyFilter('tags', newTags);
    },
    [params.tags, applyFilter],
  );

  // 分類の変更
  const setCategory = useCallback(
    (category: FilterParams['is']) => {
      applyFilter('is', category);
    },
    [applyFilter],
  );

  // プレイ人数の変更（debounce）
  const setPlayerRange = useCallback(
    (min: number | null, max: number | null) => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = setTimeout(() => {
        setParams({ minPlayer: min, maxPlayer: max });
      }, 300);
    },
    [setParams],
  );

  // プレイ時間の変更（debounce）
  const setPlaytimeRange = useCallback(
    (min: number | null, max: number | null) => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = setTimeout(() => {
        setParams({ minPlaytime: min, maxPlaytime: max });
      }, 300);
    },
    [setParams],
  );

  // 全フィルタークリア
  const clearAll = useCallback(() => {
    // クリア後に保留中の検索が古い条件を再適用しないよう取り消す。
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    setParams({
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
    });
  }, [setParams]);

  // アクティブなフィルター数
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (params.systems.length > 0) count += params.systems.length;
    if (params.tags.length > 0) count += params.tags.length;
    if (!isNil(params.minPlayer) || !isNil(params.maxPlayer)) count += 1;
    if (!isNil(params.minPlaytime) || !isNil(params.maxPlaytime)) count += 1;
    if (!isNil(params.is)) count += 1;
    if (params.author !== '') count += 1;
    return count;
  }, [params]);

  return {
    mode: 'immediate' as const,
    params,
    isPending,
    activeFilterCount,
    // 即時適用
    toggleSystem,
    toggleTag,
    setCategory,
    // debounce適用
    setPlayerRange,
    setPlaytimeRange,
    // その他
    applyFilter,
    clearAll,
  };
};

export type UseFilterStateReturn = ReturnType<typeof useFilterState>;
