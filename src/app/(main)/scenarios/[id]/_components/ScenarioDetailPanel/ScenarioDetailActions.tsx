'use client';

import {
  ArrowSquareOut,
  CheckCircle,
  Heart,
  Megaphone,
} from '@phosphor-icons/react/ssr';
import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';

import { scenarioListKeys } from '../../../listQuery';
import * as styles from './styles';
import { usePreferenceToggle } from './usePreferenceToggle';

import { useAuthPrompt } from '@/components/blocks/AuthPrompt';
import { Alert } from '@/components/elements/alert/alert';
import { Button } from '@/components/elements/button/button';
import { IconButton } from '@/components/elements/icon-button/icon-button';
import { underlineLabel, underlineLabelOnDark } from '@/styles/interaction';

import type { MouseEvent } from 'react';

type ScenarioDetailActionsProps = {
  scenarioId: string;
  isLoggedIn: boolean;
  isFavorite: boolean;
  isPlayed: boolean;
  distributeUrl?: string | null;
  onToggleFavorite: () => Promise<void>;
  onTogglePlayed: () => Promise<void>;
};

const ACTION_ICON_SIZE = 18;

/** 募集リンクと、閲覧者ごとのシナリオ操作を表示する。 */
export const ScenarioDetailActions = ({
  scenarioId,
  isLoggedIn,
  isFavorite,
  isPlayed,
  distributeUrl,
  onToggleFavorite,
  onTogglePlayed,
}: ScenarioDetailActionsProps) => {
  const openAuthPrompt = useAuthPrompt();
  const queryClient = useQueryClient();
  const invalidateLists = async () => {
    const filters = { queryKey: scenarioListKeys.all };
    // 保存前に始まった取得で、無効化したキャッシュが埋まるのを防ぐ。
    await queryClient.cancelQueries(filters);
    void queryClient.invalidateQueries(filters);
  };
  const favorite = usePreferenceToggle({
    value: isFavorite,
    onToggle: async () => {
      await onToggleFavorite();
      await invalidateLists();
    },
    isLoggedIn,
    loginMessage: 'お気に入りに追加するにはログインが必要です。',
  });
  const played = usePreferenceToggle({
    value: isPlayed,
    onToggle: async () => {
      await onTogglePlayed();
      await invalidateLists();
    },
    isLoggedIn,
    loginMessage: 'プレイ済みにするにはログインが必要です。',
  });

  const sessionHref = `/sessions/new?scenarioId=${scenarioId}` as const;
  const handleCreateSession = (event: MouseEvent<HTMLAnchorElement>) => {
    if (isLoggedIn) return;
    event.preventDefault();
    openAuthPrompt({
      message: 'セッションを作成するにはログインが必要です。',
      returnTo: sessionHref,
    });
  };

  return (
    <div className={styles.actions}>
      <div className={styles.actions_controls}>
        <Button asChild className={styles.actions_button}>
          <Link
            href={sessionHref}
            onClick={handleCreateSession}
            className="group"
          >
            <Megaphone size={ACTION_ICON_SIZE} aria-hidden />
            <span className={underlineLabelOnDark}>このシナリオで募集する</span>
          </Link>
        </Button>
        <Button
          type="button"
          variant="subtle"
          status="secondary"
          className={`group ${styles.actions_button}`}
          aria-pressed={favorite.pressed}
          aria-busy={favorite.isPending}
          // 保存中もフォーカスを外さない（二重実行は usePreferenceToggle が防ぐ）
          aria-disabled={favorite.isPending}
          onClick={favorite.toggle}
        >
          <Heart
            size={ACTION_ICON_SIZE}
            weight={favorite.pressed ? 'fill' : 'regular'}
            aria-hidden
          />
          <span className={underlineLabel}>お気に入り</span>
        </Button>
        <Button
          type="button"
          variant="subtle"
          status="secondary"
          className={`group ${styles.actions_button}`}
          aria-pressed={played.pressed}
          aria-busy={played.isPending}
          aria-disabled={played.isPending}
          onClick={played.toggle}
        >
          <CheckCircle
            size={ACTION_ICON_SIZE}
            weight={played.pressed ? 'fill' : 'regular'}
            aria-hidden
          />
          <span className={underlineLabel}>プレイ済み</span>
        </Button>
        {distributeUrl && (
          <IconButton
            asChild
            variant="subtle"
            status="secondary"
            className={styles.actions_button}
          >
            <a
              href={distributeUrl}
              aria-label="配布ページを開く"
              target="_blank"
              rel="noopener noreferrer"
            >
              <ArrowSquareOut size={ACTION_ICON_SIZE} aria-hidden />
            </a>
          </IconButton>
        )}
      </div>
      {favorite.hasError && (
        <Alert
          status="danger"
          description="お気に入りの更新に失敗しました。もう一度お試しください。"
        />
      )}
      {played.hasError && (
        <Alert
          status="danger"
          description="プレイ済みの更新に失敗しました。もう一度お試しください。"
        />
      )}
    </div>
  );
};
