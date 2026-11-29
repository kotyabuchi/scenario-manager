'use client';

import { useRef } from 'react';
import { usePathname } from 'next/navigation';
import { isNil } from 'ramda';

import { buildSessionListHref, getSessionListPath } from '../../routeState';
import { SessionBrowseDetailPane } from './SessionBrowseDetailPane';
import { scrollingListPane } from './styles';

import {
  TwoPaneStateProvider,
  twoPaneStyles,
  useListReturnPosition,
} from '@/components/blocks/TwoPaneLayout';

import type { ReactNode } from 'react';

type SessionBrowseShellProps = {
  basePath: NonNullable<ReturnType<typeof getSessionListPath>>;
  list: ReactNode;
  children: ReactNode;
};

/** 一覧をレイアウトに保持し、詳細ルートでは横に詳細を表示する。 */
export const SessionBrowseShell = ({
  basePath,
  list,
  children,
}: SessionBrowseShellProps) => {
  const pathname = usePathname();
  const shellRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLElement>(null);
  // このレイアウトは一覧と詳細を包むため、ID が不正な URL でも詳細ペインを開く。
  const isDetailRoute = pathname !== basePath;

  const handleListClick = useListReturnPosition({
    listRef,
    isListRoute: !isDetailRoute,
    isDetailHref: (path) =>
      (path !== basePath && getSessionListPath(path) === basePath) ||
      (!isDetailRoute && basePath === '/sessions' && path === '/sessions/new'),
    getScroller: () => {
      const pane = listRef.current;
      const viewport = pane?.querySelector<HTMLElement>(
        '[data-browse-panel="list"] [data-can-scroll-down]',
      );
      if (viewport && getComputedStyle(viewport).overflowY === 'auto') {
        return viewport;
      }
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
        basePath,
        getSessionListPath(link.pathname) === basePath
          ? link.search
          : window.location.search,
      ),
  });

  return (
    <TwoPaneStateProvider isDetailRoute={isDetailRoute} shellRef={shellRef}>
      <div className={twoPaneStyles.shell} ref={shellRef}>
        <div
          className={`${twoPaneStyles.grid} ${isDetailRoute ? twoPaneStyles.twoPaneGrid : ''}`}
          data-pane-open={isDetailRoute}
        >
          <section
            ref={listRef}
            tabIndex={-1}
            onClickCapture={handleListClick}
            aria-label="セッション一覧"
            className={`${twoPaneStyles.listPane} ${scrollingListPane} ${
              isDetailRoute
                ? twoPaneStyles.listPaneWithDetail
                : twoPaneStyles.singleListPane
            }`}
          >
            {list}
          </section>
          <SessionBrowseDetailPane>{children}</SessionBrowseDetailPane>
        </div>
      </div>
    </TwoPaneStateProvider>
  );
};
