'use client';

import {
  CalendarX,
  ClockCounterClockwise,
  MagnifyingGlass,
  MagnifyingGlassMinus,
  Plus,
} from '@phosphor-icons/react/ssr';
import Link from 'next/link';

import * as styles from './styles';

import { useAuthPrompt } from '@/components/blocks/AuthPrompt';
import { Button } from '@/components/elements/button/button';

type EmptyStateProps = {
  type: 'upcoming' | 'history' | 'public';
  onReset?: () => void;
  isLoggedIn?: boolean;
};

export const EmptyState = ({
  type,
  onReset,
  isLoggedIn = false,
}: EmptyStateProps) => {
  const openAuthPrompt = useAuthPrompt();
  if (type === 'upcoming') {
    return (
      <div className={styles.emptyState}>
        <CalendarX className={styles.emptyState_icon} />
        <p className={styles.emptyState_title}>
          参加予定のセッションはありません
        </p>
        <p className={styles.emptyState_subtitle}>
          公開卓を探して参加してみましょう
        </p>
        <Link href="/sessions?tab=public">
          <Button status="primary">
            <MagnifyingGlass size={16} />
            公開卓を探す
          </Button>
        </Link>
      </div>
    );
  }

  if (type === 'history') {
    return (
      <div className={styles.emptyState}>
        <ClockCounterClockwise className={styles.emptyState_icon} />
        <p className={styles.emptyState_title}>参加履歴はまだありません</p>
        <p className={styles.emptyState_subtitle}>
          セッションに参加すると、ここに履歴が表示されます
        </p>
        <Link href="/sessions?tab=public">
          <Button status="primary">
            <MagnifyingGlass size={16} />
            公開卓を探す
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.emptyState}>
      <MagnifyingGlassMinus className={styles.emptyState_icon} />
      <p className={styles.emptyState_title}>
        {onReset
          ? '条件に一致するセッションが見つかりませんでした'
          : '公開中のセッションはまだありません'}
      </p>
      <p className={styles.emptyState_subtitle}>
        {onReset
          ? '検索条件を見直して、もう一度探してみましょう'
          : '新しいセッションを作成してみましょう'}
      </p>
      {onReset && (
        <Button type="button" status="primary" onClick={onReset}>
          検索条件をクリア
        </Button>
      )}
      {!onReset && (
        <Button status="primary" asChild>
          <Link
            href="/sessions/new"
            onClick={(event) => {
              if (isLoggedIn) return;
              event.preventDefault();
              openAuthPrompt({
                message: 'セッションを作成するにはログインが必要です。',
                returnTo: '/sessions/new',
              });
            }}
          >
            <Plus size={16} />
            セッションを作成する
          </Link>
        </Button>
      )}
    </div>
  );
};
