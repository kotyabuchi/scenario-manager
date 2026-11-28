'use client';
import { useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { isNil } from 'ramda';

import { buildSessionListHref, getSessionListPath } from '../../routeState';
import * as styles from '../SessionBrowseShell/styles';
import {
  DetailPresenceContext,
  DetailScrollContext,
} from './SessionWorkspaceContext';

import { useListReturnPosition } from '@/components/blocks/TwoPaneLayout/useListReturnPosition';

import type { ReactNode } from 'react';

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
  const [present, setPresent] = useState(false);
  const detailRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLElement>(null);
  const detailPath = new RegExp(`^${basePath}/[0-9A-HJKMNP-TV-Z]{26}$`, 'i');
  const isPaneOpen = present && detailPath.test(pathname);
  const isList =
    pathname === basePath ||
    (basePath === '/sessions' && pathname === '/sessions/history');

  const handleListClick = useListReturnPosition({
    listRef,
    isListRoute: isList,
    isDetailHref: (path) =>
      ((isList || isPaneOpen) && detailPath.test(path)) ||
      (isList && basePath === '/sessions' && path === '/sessions/new'),
    getScroller: () => {
      const pane = listRef.current;
      if (
        !isNil(pane) &&
        ['auto', 'scroll'].includes(getComputedStyle(pane).overflowY)
      ) {
        return pane;
      }
      return window;
    },
    // URL への反映を待たず、カードに載っている最新の条件で一覧の位置を保存する。
    getListUrl: (link) =>
      buildSessionListHref(
        getSessionListPath(pathname) ?? basePath,
        detailPath.test(link.pathname) ? link.search : window.location.search,
      ),
  });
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
              className={`${styles.detailPane} ${
                isPaneOpen
                  ? `${styles.detailPaneVisible} ${styles.detailPaneSlideIn}`
                  : styles.detailPaneHidden
              }`}
            >
              {detail}
            </section>
          </div>
        </div>
      </DetailScrollContext.Provider>
    </DetailPresenceContext.Provider>
  );
};
