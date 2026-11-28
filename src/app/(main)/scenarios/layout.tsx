'use client';

import { useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

import { InterceptedDetailPresenceContext } from './_components/InterceptedDetailPresence';
import {
  type ScenarioListSession,
  ScenarioListSessionContext,
} from './_components/ScenarioListSession';

import * as styles from '@/components/blocks/TwoPaneLayout/styles';
import { ScrollArea } from '@/components/elements/scroll-area';

import type { ReactNode } from 'react';

type ScenariosLayoutProps = {
  children: ReactNode;
  detail: ReactNode;
};

const SCENARIO_DETAIL_PATH = /^\/scenarios\/[0-9A-HJKMNP-TV-Z]{26}$/i;

export default function ScenariosLayout({
  children,
  detail,
}: ScenariosLayoutProps) {
  const pathname = usePathname();
  const [hasInterceptedDetail, setHasInterceptedDetail] = useState(false);
  const listSessionRef = useRef<ScenarioListSession>({
    openedScenarioId: null,
    scrollTop: 0,
    listScrollElement: null,
  });
  const listSession = listSessionRef.current;
  const isScenarioDetail = SCENARIO_DETAIL_PATH.test(pathname);
  const isPaneOpen = isScenarioDetail && hasInterceptedDetail;
  const isStandalone = pathname !== '/scenarios' && !isPaneOpen;

  return (
    <ScenarioListSessionContext.Provider value={listSession}>
      <InterceptedDetailPresenceContext.Provider
        value={setHasInterceptedDetail}
      >
        <div className={styles.shell}>
          <div
            className={`${styles.grid} ${isPaneOpen ? styles.twoPaneGrid : ''}`}
            data-pane-open={isPaneOpen}
          >
            {/* 一覧の section 自体はスクロールさせない。スクロールは中の各領域（絞り込み・一覧・行一覧）が持つ */}
            <section
              aria-label={
                isStandalone
                  ? isScenarioDetail
                    ? 'シナリオ詳細'
                    : 'シナリオページ'
                  : 'シナリオ一覧'
              }
              className={`${styles.listPane} ${
                isStandalone || isPaneOpen ? '' : styles.singleListPane
              } ${isPaneOpen ? styles.listPaneWithDetail : ''}`}
            >
              {children}
            </section>
            <section
              aria-label="シナリオ詳細"
              className={`${styles.detailPane} ${
                isPaneOpen
                  ? `${styles.detailPaneVisible} ${styles.detailPaneSlideIn}`
                  : styles.detailPaneHidden
              }`}
            >
              <ScrollArea
                className={styles.detailScrollArea}
                viewportClassName={styles.detailScrollViewport}
              >
                {detail}
              </ScrollArea>
            </section>
          </div>
        </div>
      </InterceptedDetailPresenceContext.Provider>
    </ScenarioListSessionContext.Provider>
  );
}
