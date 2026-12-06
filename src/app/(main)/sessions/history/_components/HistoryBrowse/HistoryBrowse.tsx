'use client';

import { useState } from 'react';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { isNil } from 'ramda';

import { useUpcomingGroupCounts } from '../../../_components/SessionsBrowse/useUpcomingGroupCounts';
import {
  historyListQueryOptions,
  historyOverviewQueryOptions,
} from '../../../listQueries';
import { HistoryList } from '../HistoryList';
import { HistorySidePanel } from '../HistorySidePanel';
import { useHistoryFilters } from '../useHistoryFilters';
import * as styles from './styles';

import { FilterSheet } from '@/components/blocks/FilterSheet';
import { SearchQueryLengthAlert } from '@/components/blocks/SearchQueryLengthAlert';
import { useTwoPaneState } from '@/components/blocks/TwoPaneLayout';

import type { InfiniteData } from '@tanstack/react-query';
import type { HistorySession, SearchResult } from '../../../interface';

type HistoryBrowseProps = {
  viewerId: string;
  fetcher?: typeof fetch;
};

const selectTotalCount = (data: InfiniteData<SearchResult<HistorySession>>) =>
  data.pages.at(-1)?.totalCount;

/** 履歴の一覧と、幅に応じた絞り込みを表示する。 */
export const HistoryBrowse = ({ viewerId, fetcher }: HistoryBrowseProps) => {
  const { isDetailOpen, isListVisible, isWide } = useTwoPaneState();
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const historyFilters = useHistoryFilters(viewerId, fetcher);
  const { filters, query, setFilters, queryLengthErrorId } = historyFilters;
  const isBrowseVisible = isListVisible && !isDetailOpen;
  const canUseSheet = isBrowseVisible && isWide !== true;
  const overview = useQuery({
    ...historyOverviewQueryOptions(viewerId, fetcher),
    enabled: isBrowseVisible,
  });
  const groupCounts = useUpcomingGroupCounts(
    viewerId,
    'date_asc',
    'all',
    isBrowseVisible,
    fetcher,
  );
  // シートは一覧が取得した結果から件数だけを購読する。
  const { data: totalCount, isPlaceholderData } = useInfiniteQuery({
    ...historyListQueryOptions(viewerId, query, fetcher),
    enabled: false,
    select: selectTotalCount,
  });

  if (!canUseSheet && isSheetOpen) setIsSheetOpen(false);
  if (!isBrowseVisible) return null;

  const facets = overview.data?.facets;
  const sidePanel = {
    groupCounts,
    filters,
    onFiltersChange: setFilters,
    ...(isNil(facets) ? {} : { facets }),
  };
  const activeFilterCount =
    filters.roles.length + filters.statuses.length + filters.systems.length;

  return (
    <div className={styles.browse_layout}>
      {isWide !== false ? (
        <div className={styles.browse_sideColumn}>
          <HistorySidePanel {...sidePanel} variant="panel" />
        </div>
      ) : null}
      <HistoryList
        viewerId={viewerId}
        {...(isNil(fetcher) ? {} : { fetcher })}
        overview={overview}
        historyFilters={historyFilters}
        filterAction={
          canUseSheet ? (
            <div className={styles.browse_narrowOnly}>
              <FilterSheet
                activeFilterCount={activeFilterCount}
                totalCount={isPlaceholderData ? undefined : totalCount}
                open={isSheetOpen}
                onOpenChange={setIsSheetOpen}
              >
                {isSheetOpen ? (
                  <SearchQueryLengthAlert failureId={queryLengthErrorId} />
                ) : null}
                <HistorySidePanel
                  {...sidePanel}
                  variant="sheet"
                  onNavigate={() => setIsSheetOpen(false)}
                />
              </FilterSheet>
            </div>
          ) : null
        }
      />
    </div>
  );
};

export type { HistoryBrowseProps };
