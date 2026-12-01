'use client';

import { Plus, SignIn } from '@phosphor-icons/react/ssr';
import { usePathname } from 'next/navigation';

import * as styles from './styles';
import { UserMenu } from './UserMenu';

import { findCurrentNavItem } from '@/components/blocks/SideMenu';
import { ToneToggle } from '@/components/blocks/ToneToggle';
import { Button } from '@/components/elements/button/button';
import { LinkButton } from '@/components/elements/link-button';
import { useAuth } from '@/context';
import { useDiscordAuth } from '@/hooks/useDiscordAuth';

type DesktopHeaderProps = {
  /** ユーザーメニューの「ログアウト」で呼ぶ Server Action */
  onLogout: () => Promise<void>;
};

/**
 * DesktopHeader - PC（lg以上）のアプリヘッダー
 *
 * 左に現在のセクション名（画面タイトル）、右に配色の切り替え・（セッションの画面では）「セッションを作成」・
 * ログイン中のユーザーメニュー（未ログイン時はログインボタン）。
 * サービス名は SideMenu が出すので、ここには置かない。ナビ項目に無いページではタイトルを出さない。
 * 背景の上に直接置き、面は持たない。モバイル・タブレットは GlobalHeader が担う。
 */
export const DesktopHeader = ({ onLogout }: DesktopHeaderProps) => {
  const pathname = usePathname();
  const { user, discordMeta, isLoading, isAuthenticated } = useAuth();
  const { login } = useDiscordAuth();

  const section = findCurrentNavItem(pathname);
  const isLoggedIn = !isLoading && isAuthenticated;
  // セッションの画面では、作成の入口をヘッダーに置く（一覧の見出しの行には置かない）
  const showSessionCreateButton =
    pathname.startsWith('/sessions') && pathname !== '/sessions/new';

  return (
    <header className={styles.header}>
      {section && <p className={styles.title}>{section.label}</p>}
      <div className={styles.actions}>
        <ToneToggle />
        {isLoggedIn && showSessionCreateButton ? (
          <LinkButton href="/sessions/new">
            <Plus size={16} aria-hidden="true" />
            セッションを作成
          </LinkButton>
        ) : null}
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
