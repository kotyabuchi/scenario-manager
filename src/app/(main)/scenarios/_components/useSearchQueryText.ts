'use client';

import { useEffect, useMemo, useState } from 'react';

import { parseSearchQuery, serializeSearchQuery } from '../searchQuery';

import type {
  SystemItem,
  TagItem,
} from '@/components/blocks/FilterPanel/interface';
import type { FilterParams } from '../searchParams';

type UseSearchQueryTextOptions = {
  committed: FilterParams;
  systems: SystemItem[];
  tags: TagItem[];
  commitWith: (params: FilterParams) => void;
};

/**
 * URLへ確定済みの条件と検索欄の入力中テキストを双方向に同期する。
 */
export const useSearchQueryText = ({
  committed,
  systems,
  tags,
  commitWith,
}: UseSearchQueryTextOptions) => {
  const serializedCommitted = useMemo(
    () => serializeSearchQuery(committed, { systems, tags }),
    [committed, systems, tags],
  );
  const [value, setValue] = useState(serializedCommitted);

  useEffect(() => {
    setValue(serializedCommitted);
  }, [serializedCommitted]);

  const submit = () => {
    const next = parseSearchQuery(value, { systems, tags });
    setValue(serializeSearchQuery(next, { systems, tags }));
    commitWith(next);
  };

  return { value, setValue, submit };
};

export type UseSearchQueryTextReturn = ReturnType<typeof useSearchQueryText>;
