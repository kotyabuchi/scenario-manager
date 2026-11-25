'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

import { resolveSessionReturnTo } from '../../routeState';
import { useSessionListSession } from '../SessionListSession';
import {
  DetailPresenceContext,
  DetailScrollContext,
} from './SessionWorkspaceContext';
import * as styles from './styles';

import type { MouseEvent, ReactNode } from 'react';

type SessionWorkspaceProps = {
  children: ReactNode;
  detail: ReactNode;
  basePath: '/sessions' | '/recruitments';
};
export const SessionWorkspace = ({
  children,
  detail,
  basePath,
}: SessionWorkspaceProps) => {
  const pathname = usePathname();
  const session = useSessionListSession();
  const sessionRef = useRef(session);
  sessionRef.current = session;
  const [present, setPresent] = useState(false);
  const detailRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLElement>(null);
  const isDetailPath = new RegExp(
    `^${basePath}/[0-9A-HJKMNP-TV-Z]{26}$`,
    'i',
  ).test(pathname);
  const isPaneOpen = present && isDetailPath;
  const isList =
    pathname === basePath ||
    (basePath === '/sessions' && pathname === '/sessions/history');

  useEffect(() => {
    if (!isList || !sessionRef.current) return;
    const current = new URL(window.location.href);
    if (current.pathname !== pathname) return;
    current.searchParams.sort();
    const position = sessionRef.current.takePosition(
      `${current.pathname}${current.search}`,
    );
    if (!position) return;
    let frame = 0;
    let cancelled = false;
    const startedAt = performance.now();
    const cancel = () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      window.removeEventListener('pointerdown', cancel);
      window.removeEventListener('keydown', cancel);
    };
    window.addEventListener('pointerdown', cancel, { once: true });
    window.addEventListener('keydown', cancel, { once: true });
    const restore = () => {
      if (cancelled) return;
      const location = new URL(window.location.href);
      location.searchParams.sort();
      if (`${location.pathname}${location.search}` !== position.listUrl) {
        cancel();
        return;
      }
      const pane = listRef.current;
      if (!pane) return;
      const target = Array.from(
        pane.querySelectorAll<HTMLAnchorElement>('a[href]'),
      ).find((link) => new URL(link.href).pathname === position.targetPath);
      if (!target && performance.now() - startedAt < 2000) {
        frame = requestAnimationFrame(restore);
        return;
      }
      const scrollingPane = ['auto', 'scroll'].includes(
        getComputedStyle(pane).overflowY,
      );
      if (scrollingPane) pane.scrollTop = position.scrollTop;
      else window.scrollTo({ top: position.scrollTop, behavior: 'auto' });
      (target ?? pane).focus({ preventScroll: true });
      cancel();
    };
    frame = requestAnimationFrame(restore);
    return () => {
      cancel();
    };
  }, [pathname, isList]);

  const handleListClick = (event: MouseEvent<HTMLElement>) => {
    if (
      !isList ||
      !session ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const link = target.closest<HTMLAnchorElement>('a[href]');
    if (!link || link.target || link.origin !== window.location.origin) return;
    const isDetail = new RegExp(
      `^${basePath}/[0-9A-HJKMNP-TV-Z]{26}$`,
      'i',
    ).test(link.pathname);
    if (
      !isDetail &&
      !(basePath === '/sessions' && link.pathname === '/sessions/new')
    )
      return;
    const returnTo = new URL(link.href).searchParams.get('returnTo');
    const current = returnTo
      ? new URL(
          resolveSessionReturnTo(returnTo, basePath),
          window.location.origin,
        )
      : new URL(window.location.href);
    if (current.pathname !== window.location.pathname) return;
    current.searchParams.sort();
    const pane = listRef.current;
    if (!pane) return;
    const scrollingPane = ['auto', 'scroll'].includes(
      getComputedStyle(pane).overflowY,
    );
    session.savePosition({
      listUrl: `${current.pathname}${current.search}`,
      targetPath: link.pathname,
      scrollTop: scrollingPane ? pane.scrollTop : window.scrollY,
    });
  };
  return (
    <DetailPresenceContext.Provider value={setPresent}>
      <DetailScrollContext.Provider value={isPaneOpen ? detailRef : undefined}>
        <div className={styles.shell}>
          <div
            className={`${styles.grid} ${isPaneOpen ? styles.twoPaneGrid : ''}`}
          >
            <section
              ref={listRef}
              tabIndex={-1}
              onClickCapture={handleListClick}
              aria-label={
                isList || isPaneOpen ? 'セッション一覧' : 'セッション詳細'
              }
              className={`${styles.listPane} ${isList || isPaneOpen ? styles.scrollingListPane : ''} ${isPaneOpen ? styles.listPaneWithDetail : isList ? styles.singleListPane : ''}`}
            >
              {children}
            </section>
            <section
              ref={detailRef}
              aria-label="セッション詳細"
              className={`${styles.detailPane} ${isPaneOpen ? styles.detailPaneVisible : styles.detailPaneHidden}`}
            >
              {detail}
            </section>
          </div>
        </div>
      </DetailScrollContext.Provider>
    </DetailPresenceContext.Provider>
  );
};
