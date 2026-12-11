'use client';

import { useOptimistic, useTransition } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import { toggleVoteAction } from '../actions';
import { feedbackListKey } from '../feedbackQueries';

/**
 * 投票の楽観的更新ロジックを共通化するhook
 */
export const useVoteToggle = (
  feedbackId: string,
  initialHasVoted: boolean,
  initialVoteCount: number,
) => {
  const queryClient = useQueryClient();
  const [isPending, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(
    { hasVoted: initialHasVoted, voteCount: initialVoteCount },
    (current, _action: 'toggle') => ({
      hasVoted: !current.hasVoted,
      voteCount: current.hasVoted
        ? Math.max(current.voteCount - 1, 0)
        : current.voteCount + 1,
    }),
  );

  const toggle = () => {
    startTransition(async () => {
      setOptimistic('toggle');
      const result = await toggleVoteAction(feedbackId);
      if (!result.success) {
        // 楽観的更新は transition 完了時に base state へ自動ロールバック
        throw result.error;
      }
      // 一覧がクライアント取得に変わったため、楽観値を API の確定値に更新する。
      await queryClient.invalidateQueries({ queryKey: feedbackListKey });
    });
  };

  return { ...optimistic, isPending, toggle };
};
