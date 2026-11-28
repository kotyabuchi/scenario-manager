'use client';

import { sessionListKeys } from '../listQueries';

import { getQueryClient } from '@/lib/queryClient';

/** セッションと募集の取得済み一覧を無効化する。 */
export const markSessionListsDirty = () => {
  void getQueryClient().invalidateQueries({ queryKey: sessionListKeys.all });
};
