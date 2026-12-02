'use client';

import { useId } from 'react';
import { ArrowLeft } from '@phosphor-icons/react/ssr';
import { useInfiniteQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useQueryStates } from 'nuqs';
import { isNil } from 'ramda';

import { upcomingListQueryOptions } from '../../listQueries';
import { buildSessionListHref, toListQuery } from '../../routeState';
import {
  serializeUpcomingSearchParams,
  upcomingSearchParamsParsers,
} from '../../searchParams';
import { getUpcomingGroupVisibility } from '../../upcomingGroups';
import { SessionCompactGroup } from './SessionCompactGroup';
import * as styles from './styles';

import {
  BrowsePanel,
  BrowsePanelHeader,
} from '@/components/blocks/BrowsePanel';
import { Badge } from '@/components/elements/badge';
import { underlineLabel } from '@/styles/interaction';

type SessionCompactListProps = {
  viewerId: string;
  selectedSessionId?: string | undefined;
  fetcher?: typeof fetch | undefined;
};

/** 詳細ペインの横で、現在の一覧条件を保ったままセッションを切り替える。 */
export const SessionCompactList = ({
  viewerId,
  selectedSessionId,
  fetcher,
}: SessionCompactListProps) => {
  const titleId = useId();
  const [params] = useQueryStates(upcomingSearchParamsParsers);
  const { group, upcomingSort } = params;
  const { showScheduled, unscheduledGroup } = getUpcomingGroupVisibility(group);
  const listQuery = toListQuery(
    '/sessions',
    serializeUpcomingSearchParams(params),
  );

  const scheduled = useInfiniteQuery({
    ...upcomingListQueryOptions(viewerId, upcomingSort, 'scheduled', fetcher),
    enabled: showScheduled,
  });
  const unscheduled = useInfiniteQuery({
    ...upcomingListQueryOptions(
      viewerId,
      upcomingSort,
      unscheduledGroup ?? 'unscheduled',
      fetcher,
    ),
    enabled: !isNil(unscheduledGroup),
  });

  const scheduledCount = scheduled.data?.pages.at(-1)?.totalCount;
  const unscheduledCount = unscheduled.data?.pages.at(-1)?.totalCount;
  let totalCount = showScheduled ? scheduledCount : unscheduledCount;
  if (group === 'all') {
    totalCount =
      isNil(scheduledCount) || isNil(unscheduledCount)
        ? undefined
        : scheduledCount + unscheduledCount;
  }

  return (
    <BrowsePanel
      as="nav"
      layout="compact"
      aria-labelledby={titleId}
      fixedHeader={
        <div className={styles.compactList_header}>
          <Link
            href={buildSessionListHref('/sessions', listQuery)}
            className={styles.compactList_backLink}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span className={underlineLabel}>一覧に戻る</span>
          </Link>
          <BrowsePanelHeader
            id={titleId}
            title="セッション"
            layout="compact"
            titleAddon={
              isNil(totalCount) ? null : (
                <>
                  <Badge size="sm" variant="muted" aria-hidden="true">
                    {totalCount}
                  </Badge>
                  <span className={styles.srOnly}>{totalCount}件</span>
                </>
              )
            }
          />
        </div>
      }
    >
      <div className={styles.compactList_groups}>
        {showScheduled ? (
          <SessionCompactGroup
            group="scheduled"
            query={scheduled}
            listQuery={listQuery}
            selectedSessionId={selectedSessionId}
          />
        ) : null}
        {isNil(unscheduledGroup) ? null : (
          <SessionCompactGroup
            key={unscheduledGroup}
            group={unscheduledGroup}
            query={unscheduled}
            listQuery={listQuery}
            selectedSessionId={selectedSessionId}
          />
        )}
      </div>
    </BrowsePanel>
  );
};
