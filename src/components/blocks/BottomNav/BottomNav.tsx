'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Calendar,
  DotsThree,
  House,
  User,
  X,
} from '@phosphor-icons/react/ssr';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { isNil } from 'ramda';

import { useAuthPrompt } from '../AuthPrompt';
import { FeedbackModal } from '../FeedbackModal';
import { ScenarioRegisterDialog } from '../ScenarioRegisterDialog';
import { SpeedDialPanel } from '../SpeedDialFAB/SpeedDialPanel';
import { shareCurrentPage } from '../SpeedDialFAB/share';
import { useSpeedDial } from '../SpeedDialFAB/useSpeedDial';
import * as styles from './styles';

import { useAuth } from '@/context';
import { useSystemMessageActions } from '@/hooks/useSystemMessage';

import type { Route } from 'next';
import type { MouseEvent } from 'react';

type NavItem = {
  href: Route<`/users/${string}`>;
  label: string;
  icon: typeof House;
};

const LEFT_NAV_ITEMS: NavItem[] = [
  { href: '/home', label: 'ホーム', icon: House },
  { href: '/sessions', label: 'セッション', icon: Calendar },
];

const SCENARIOS_ITEM: NavItem = {
  href: '/scenarios',
  label: 'シナリオ',
  icon: BookOpen,
};

const SCROLL_THRESHOLD = 10;

export const BottomNav = () => {
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);
  const { isOpen, close, toggle } = useSpeedDial();
  const isVisible = visible || isOpen;
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [isScenarioRegisterOpen, setIsScenarioRegisterOpen] = useState(false);
  const { addMessage } = useSystemMessageActions();
  const { user, isLoading, isAuthenticated: isAuthenticatedNow } = useAuth();
  const userId = !isLoading && isAuthenticatedNow ? user?.userId : undefined;
  const openAuthPrompt = useAuthPrompt();
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);
  const shouldRestoreFocusRef = useRef(true);

  useEffect(() => {
    const shouldFocusMenu = isOpen;
    const shouldFocusToggle =
      !isOpen && wasOpenRef.current && shouldRestoreFocusRef.current;
    const focusTimer = window.setTimeout(() => {
      if (shouldFocusMenu) menuRef.current?.querySelector('button')?.focus();
      else if (shouldFocusToggle) toggleRef.current?.focus();
    }, 50);
    wasOpenRef.current = isOpen;
    if (!isOpen) shouldRestoreFocusRef.current = true;
    return () => window.clearTimeout(focusTimer);
  }, [isOpen]);

  const handleActionClose = () => {
    shouldRestoreFocusRef.current = false;
    close();
  };

  const handleFeedbackOpen = () => {
    handleActionClose();
    setIsFeedbackOpen(true);
  };

  const handleFeedbackOpenChange = (details: { open: boolean }) => {
    setIsFeedbackOpen(details.open);
  };

  const handleScenarioRegister = () => {
    handleActionClose();
    setIsScenarioRegisterOpen(true);
  };

  const handleScenarioRegisterOpenChange = (details: { open: boolean }) => {
    setIsScenarioRegisterOpen(details.open);
  };

  const handleShare = useCallback(async () => {
    shouldRestoreFocusRef.current = false;
    close();
    try {
      const result = await shareCurrentPage();
      if (result === 'clipboard') {
        addMessage('success', 'リンクをコピーしました');
      }
    } catch {
      addMessage('danger', 'シェアに失敗しました');
    }
  }, [close, addMessage]);

  const handleScroll = useCallback(() => {
    const currentY = window.scrollY;
    const delta = currentY - lastScrollY.current;

    if (delta > SCROLL_THRESHOLD && !isOpen) {
      // 下へスクロール（コンテンツを読み進め）→ 隠す
      setVisible(false);
    } else if (delta < -SCROLL_THRESHOLD) {
      // 上へスクロール（戻る）→ 表示
      setVisible(true);
    }

    lastScrollY.current = currentY;
  }, [isOpen]);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  const handleHomeClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (isAuthenticatedNow) return;
    event.preventDefault();
    openAuthPrompt({
      message: 'ホームを見るにはログインが必要です。',
      returnTo: '/home',
    });
  };

  const renderNavLink = ({ href, label, icon: Icon }: NavItem) => {
    const active = pathname === href || pathname.startsWith(`${href}/`);
    return (
      <Link
        key={href}
        href={href}
        className={styles.navItem({ active })}
        aria-current={active ? 'page' : undefined}
        {...(href === '/home' ? { onClick: handleHomeClick } : {})}
      >
        <span className={styles.navIcon({ active })}>
          <Icon
            size={24}
            weight={active ? 'fill' : 'regular'}
            aria-hidden="true"
          />
        </span>
        <span className={styles.navLabel}>{label}</span>
      </Link>
    );
  };

  return (
    <>
      <button
        type="button"
        className={styles.speedDial_overlay({ visible: isOpen })}
        onClick={close}
        aria-hidden="true"
        tabIndex={-1}
      />
      <div
        className={styles.navWrapper({ visible: isVisible })}
        data-bottom-nav-visible={isVisible}
      >
        <nav className={styles.nav} aria-label="モバイルナビゲーション">
          {LEFT_NAV_ITEMS.map(renderNavLink)}

          {/* 中央のクイック操作 */}
          <div className={styles.fabWrapper}>
            <section
              id="mobile-quick-actions"
              ref={menuRef}
              className={styles.speedDial_menu({ visible: isOpen })}
              aria-label="クイック操作"
              aria-hidden={!isOpen}
              inert={!isOpen}
            >
              <SpeedDialPanel
                isAuthenticated={isAuthenticatedNow}
                onClose={handleActionClose}
                onFeedbackOpen={handleFeedbackOpen}
                onScenarioRegister={handleScenarioRegister}
                onShare={handleShare}
              />
            </section>
            <button
              type="button"
              ref={toggleRef}
              className={styles.fab}
              onClick={toggle}
              aria-label={isOpen ? 'メニューを閉じる' : 'メニューを開く'}
              aria-expanded={isOpen}
              aria-controls="mobile-quick-actions"
            >
              <span className={styles.fabCircle}>
                {isOpen ? (
                  <X size={24} weight="bold" aria-hidden="true" />
                ) : (
                  <DotsThree size={24} weight="bold" aria-hidden="true" />
                )}
              </span>
              <span className={styles.fabLabel} aria-hidden="true">
                {isOpen ? '閉じる' : 'メニュー'}
              </span>
            </button>
          </div>

          {renderNavLink(SCENARIOS_ITEM)}
          {isNil(userId)
            ? null
            : renderNavLink({
                href: `/users/${encodeURIComponent(userId)}`,
                label: 'マイページ',
                icon: User,
              })}
        </nav>
      </div>
      <FeedbackModal
        open={isFeedbackOpen}
        onOpenChange={handleFeedbackOpenChange}
      />
      <ScenarioRegisterDialog
        open={isScenarioRegisterOpen}
        onOpenChange={handleScenarioRegisterOpenChange}
      />
    </>
  );
};
