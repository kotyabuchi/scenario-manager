'use client';

import { useRef } from 'react';
import { usePathname } from 'next/navigation';

import { isScenarioDetailRoute } from '../routePaths';
import { ScenarioBrowseDetailPane } from './ScenarioBrowseDetailPane';

import {
  TwoPaneStateProvider,
  twoPaneStyles,
} from '@/components/blocks/TwoPaneLayout';

import type { PropsWithChildren, ReactNode } from 'react';

type ScenarioBrowseShellProps = PropsWithChildren<{ list: ReactNode }>;

/** 一覧をレイアウトに保持し、詳細ルートでは横に詳細を表示する。 */
export const ScenarioBrowseShell = ({
  list,
  children,
}: ScenarioBrowseShellProps) => {
  const shellRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const isDetailRoute = isScenarioDetailRoute(pathname);

  return (
    <TwoPaneStateProvider isDetailRoute={isDetailRoute} shellRef={shellRef}>
      <div className={twoPaneStyles.shell} ref={shellRef}>
        <div
          className={`${twoPaneStyles.grid} ${isDetailRoute ? twoPaneStyles.twoPaneGrid : ''}`}
          data-pane-open={isDetailRoute}
        >
          <section
            aria-label="シナリオ一覧"
            className={`${twoPaneStyles.listPane} ${
              isDetailRoute
                ? twoPaneStyles.listPaneWithDetail
                : twoPaneStyles.singleListPane
            }`}
          >
            {list}
          </section>
          <ScenarioBrowseDetailPane>{children}</ScenarioBrowseDetailPane>
        </div>
      </div>
    </TwoPaneStateProvider>
  );
};
