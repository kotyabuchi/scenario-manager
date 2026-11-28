import { useState } from 'react';
import { hashKey } from '@tanstack/react-query';

import type { InfiniteData, QueryKey } from '@tanstack/react-query';
import type { SearchResult } from '../interface';

/** サーバーから受け取った最初のページを、初回条件のキャッシュにだけ渡す。 */
export const useInitialSessionListData = <T>(
  queryKey: QueryKey,
  getInitialResult: () => SearchResult<T>,
): (() => InfiniteData<SearchResult<T>, number> | undefined) => {
  const key = hashKey(queryKey);
  const [initialKey] = useState(key);
  return () =>
    key === initialKey
      ? { pages: [getInitialResult()], pageParams: [0] }
      : undefined;
};
