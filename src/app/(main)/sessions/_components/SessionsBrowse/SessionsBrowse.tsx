'use client';

import { useState } from 'react';

import { SessionPagePanel } from '../SessionPagePanel';
import { SessionsSidePanel } from '../SessionsSidePanel';
import { UpcomingTab } from '../UpcomingTab';
import * as styles from './styles';
import { useSessionsSidePanel } from './useSessionsSidePanel';

import { FilterSheet } from '@/components/blocks/FilterSheet';
import { useTwoPaneState } from '@/components/blocks/TwoPaneLayout';

type SessionsBrowseProps = {
  viewerId: string;
  today: string;
  fetcher?: typeof fetch;
};

/** 一覧ルートで左の列を表示し、狭い画面では見出しから開けるようにする。 */
export const SessionsBrowse = ({
  viewerId,
  today,
  fetcher,
}: SessionsBrowseProps) => {
  const { isDetailOpen, isWide } = useTwoPaneState();
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const sidePanel = useSessionsSidePanel(
    viewerId,
    today,
    !isDetailOpen,
    fetcher,
  );
  const canUseSheet = !isDetailOpen && isWide !== true;
  if (!canUseSheet && isSheetOpen) setIsSheetOpen(false);

  return (
    <div className={isDetailOpen ? undefined : styles.browse_layout}>
      {!isDetailOpen && isWide !== false ? (
        <div className={styles.browse_sideColumn}>
          <SessionsSidePanel {...sidePanel} />
        </div>
      ) : null}
      <SessionPagePanel
        title="セッション"
        description="参加・主催しているセッション"
        createAction={{
          href: '/sessions/new',
          label: 'セッションを作成',
          compactLabel: '新規作成',
        }}
        headingAction={
          canUseSheet ? (
            <div className={styles.browse_narrowOnly}>
              <FilterSheet
                activeFilterCount={0}
                totalCount={sidePanel.counts.all}
                open={isSheetOpen}
                onOpenChange={setIsSheetOpen}
              >
                <SessionsSidePanel
                  {...sidePanel}
                  variant="sheet"
                  onNavigate={() => setIsSheetOpen(false)}
                />
              </FilterSheet>
            </div>
          ) : null
        }
      >
        <UpcomingTab viewerId={viewerId} {...(fetcher ? { fetcher } : {})} />
      </SessionPagePanel>
    </div>
  );
};
