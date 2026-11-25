'use client';

import { SignIn } from '@phosphor-icons/react/ssr';
import { usePathname } from 'next/navigation';

import * as styles from './styles';
import { UserMenu } from './UserMenu';

import { findCurrentNavItem } from '@/components/blocks/SideMenu';
import { ToneToggle } from '@/components/blocks/ToneToggle';
import { Button } from '@/components/elements/button/button';
import { useAuth } from '@/context';
import { useDiscordAuth } from '@/hooks/useDiscordAuth';

type DesktopHeaderProps = {
  /** ユーザーメニューの「ログアウト」で呼ぶ Server Action */
  onLogout: () => Promise<void>;
};

/**
 * DesktopHeader - PC（lg以上）のアプリヘッダー
 *
 * 左にサービス名と現在のセクション名、右に配色の切り替えとログイン中のユーザーメニュー（未ログイン時はログインボタン）。
 * 背景の上に直接置き、面は持たない。モバイル・タブレットは GlobalHeader が担う。
 */
export const DesktopHeader = ({ onLogout }: DesktopHeaderProps) => {
  const pathname = usePathname();
  const { user, discordMeta, isLoading, isAuthenticated } = useAuth();
  const { login } = useDiscordAuth();

  const section = findCurrentNavItem(pathname);
  const isLoggedIn = !isLoading && isAuthenticated;

  return (
    <header className={styles.header}>
      <p className={styles.title}>
        シナプレ管理くん
        {section && <strong className={styles.section}>{section.label}</strong>}
      </p>
      <div className={styles.actions}>
        <ToneToggle />
        {isLoggedIn ? (
          <UserMenu
            displayName={user?.nickname ?? discordMeta?.displayName ?? 'ゲスト'}
            avatarUrl={user?.avatar ?? discordMeta?.avatarUrl ?? null}
            onLogout={onLogout}
          />
        ) : (
          <Button
            variant="solid"
            status="primary"
            prefix={<SignIn size={16} aria-hidden="true" />}
            onClick={() => login()}
          >
            ログイン
          </Button>
        )}
      </div>
    </header>
  );
};
