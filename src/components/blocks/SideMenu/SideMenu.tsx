'use client';

import { BookOpen, Info, Plus } from '@phosphor-icons/react/ssr';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { isNavItemActive, MAIN_NAV_ITEMS } from './navItems';
import * as styles from './styles';

import { useAuthPrompt } from '@/components/blocks/AuthPrompt';
import { ScenarioRegisterDialog } from '@/components/blocks/ScenarioRegisterDialog';
import { useAuth } from '@/context';
import { underlineLabel } from '@/styles/interaction';

import type { MouseEvent } from 'react';

/**
 * SideMenu - PC（lg以上）のグローバルナビゲーション
 *
 * 普段はアイコンだけの細い列。ホバーまたはメニュー内へのフォーカスで、
 * メイン領域の上に重ねてラベル付きの幅へ広がる（列が占める幅は変わらない）。
 * ラベルは閉じている間も DOM に残し、各リンクのアクセシブル名を保つ。
 * モバイルでは表示せず、BottomNav / SpeedDialFAB が役割を担う。
 */
export const SideMenu = () => {
  const pathname = usePathname();
  const { isLoading, isAuthenticated } = useAuth();
  const openAuthPrompt = useAuthPrompt();

  const isLoggedIn = !isLoading && isAuthenticated;
  const isAboutActive = isNavItemActive('/about', pathname);
  const handleHomeClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (isAuthenticated) return;
    event.preventDefault();
    openAuthPrompt({
      message: 'ホームを見るにはログインが必要です。',
      returnTo: '/home',
    });
  };

  return (
    <aside className={styles.sideMenu} aria-label="メインナビゲーション">
      <div className={styles.panel}>
        <Link
          href="/home"
          className={`group ${styles.brand}`}
          onClick={handleHomeClick}
        >
          <span className={styles.brandTile}>
            <BookOpen size={24} weight="fill" aria-hidden="true" />
          </span>
          <span className={`${styles.brandLabel} ${underlineLabel}`}>
            シナプレ管理くん
          </span>
        </Link>

        <nav className={styles.nav} aria-label="メインメニュー">
          {MAIN_NAV_ITEMS.map((item) => {
            const active = isNavItemActive(item.href, pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`group ${styles.item({ active })}`}
                {...(item.href === '/home' ? { onClick: handleHomeClick } : {})}
              >
                <span className={styles.itemIcon({ active })}>
                  <item.icon
                    size={24}
                    weight={active ? 'fill' : 'regular'}
                    aria-hidden="true"
                  />
                </span>
                <span className={`${styles.itemLabel} ${underlineLabel}`}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className={styles.bottom}>
          {isLoggedIn && (
            <ScenarioRegisterDialog>
              <button
                type="button"
                className={`group ${styles.item({ active: false })}`}
              >
                <span className={styles.itemIcon({ active: false })}>
                  <Plus size={24} aria-hidden="true" />
                </span>
                <span className={`${styles.itemLabel} ${underlineLabel}`}>
                  シナリオを登録
                </span>
              </button>
            </ScenarioRegisterDialog>
          )}
          <Link
            href="/about"
            aria-current={isAboutActive ? 'page' : undefined}
            className={`group ${styles.item({ active: isAboutActive })}`}
          >
            <span className={styles.itemIcon({ active: isAboutActive })}>
              <Info
                size={24}
                weight={isAboutActive ? 'fill' : 'regular'}
                aria-hidden="true"
              />
            </span>
            <span className={`${styles.itemLabel} ${underlineLabel}`}>
              サービスについて
            </span>
          </Link>
        </div>
      </div>
    </aside>
  );
};
