'use client';

import { useCallback, useRef, useTransition } from 'react';
import { useQueryStates } from 'nuqs';

import { countActiveFilters, getFilterOptionPatch } from './filterSelection';

import {
  DEFAULT_FILTER,
  type FilterParams,
  filterParsers,
} from '@/app/(main)/scenarios/searchParams';

import type { FilterOptionGroup, FilterOptionState } from './interface';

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

  const setOption = useCallback(
    (group: FilterOptionGroup, id: string, state: FilterOptionState) => {
      setParams((current) => getFilterOptionPatch(current, group, id, state));
    },
    [setParams],
  );

  // 分類の変更
  const setCategory = useCallback(
    (category: FilterParams['is']) => {
      setParams({
        is: category,
        notIs: params.notIs.filter((value) => value !== category),
      });
    },
    [params.notIs, setParams],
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
    setParams(DEFAULT_FILTER);
  }, [setParams]);

  return {
    mode: 'immediate' as const,
    params,
    isPending,
    activeFilterCount: countActiveFilters(params),
    // 即時適用
    setOption,
    setCategory,
    // debounce適用
    setPlayerRange,
    setPlaytimeRange,
    // その他
    clearAll,
  };
};

export type UseFilterStateReturn = ReturnType<typeof useFilterState>;
