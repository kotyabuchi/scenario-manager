'use server';

import { revalidatePath } from 'next/cache';
import { isNil } from 'ramda';

import { getUserByAuthUserId, toggleFavorite, togglePlayed } from './adapter';

import { createClient } from '@/lib/supabase/server';

const getCurrentUserId = async (): Promise<string> => {
  const supabase = await createClient();
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();
  if (isNil(authUser)) throw new Error('ログインが必要です');

  const userResult = await getUserByAuthUserId(authUser.id);
  if (!userResult.success || isNil(userResult.data)) {
    throw new Error('ユーザー情報を取得できませんでした');
  }

  return userResult.data.userId;
};

/**
 * 操作時点の認証情報でお気に入りを切り替える。
 */
export const toggleFavoriteForCurrentUserAction = async (
  scenarioId: string,
): Promise<void> => {
  const userId = await getCurrentUserId();
  const result = await toggleFavorite(scenarioId, userId);
  if (!result.success) throw result.error;

  revalidatePath(`/scenarios/${scenarioId}`);
};

/**
 * 操作時点の認証情報でプレイ済み状態を切り替える。
 */
export const togglePlayedForCurrentUserAction = async (
  scenarioId: string,
): Promise<void> => {
  const userId = await getCurrentUserId();
  const result = await togglePlayed(scenarioId, userId);
  if (!result.success) throw result.error;

  revalidatePath(`/scenarios/${scenarioId}`);
};
