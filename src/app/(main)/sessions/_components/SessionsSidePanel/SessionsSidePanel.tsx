'use client';

import { useId } from 'react';
import { CaretRight, ClockCounterClockwise } from '@phosphor-icons/react/ssr';
import Link from 'next/link';
import { useQueryStates } from 'nuqs';
import { isNil } from 'ramda';

import {
  serializeUpcomingSearchParams,
  upcomingSearchParamsParsers,
} from '../../searchParams';
import * as styles from './styles';

import {
  BrowsePanel,
  BrowsePanelHeader,
} from '@/components/blocks/BrowsePanel';
import { MiniCalendar } from '@/components/blocks/MiniCalendar';
import { Card } from '@/components/elements/card/card';
import { RadioGroup } from '@/components/elements/radio-group';
import { Skeleton } from '@/components/elements/skeleton';
import {
  formatSessionDateLong,
  toSessionSchedule,
} from '@/lib/sessionSchedule';
import { underlineLabel } from '@/styles/interaction';

import type { NextUpcomingSession } from '../../interface';

const GROUPS = [
  { value: 'all', label: 'すべて' },
  { value: 'scheduled', label: '参加予定' },
  { value: 'adjusting', label: '日程調整' },
  { value: 'recruiting', label: '募集中' },
] as const;

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

type SessionsSidePanelProps = {
  counts: Record<(typeof GROUPS)[number]['value'], number | undefined>;
  nextSession: NextUpcomingSession | null | undefined;
  isNextSessionError?: boolean;
  month: string;
  today: string;
  markedDates: readonly string[];
  onPreviousMonth?: (() => void) | undefined;
  onNextMonth?: (() => void) | undefined;
  onNavigate?: (() => void) | undefined;
  variant?: 'panel' | 'sheet';
  isCalendarError?: boolean;
};

/** 表示の切り替え、履歴、直近の開催、月ごとの日程を一覧のそばに表示する。 */
export const SessionsSidePanel = ({
  counts,
  nextSession,
  isNextSessionError = false,
  month,
  today,
  markedDates,
  onPreviousMonth,
  onNextMonth,
  onNavigate,
  variant = 'panel',
  isCalendarError = false,
}: SessionsSidePanelProps) => {
  const titleId = useId();
  const nextTitleId = useId();
  const [query, setQuery] = useQueryStates(upcomingSearchParamsParsers, {
    history: 'push',
    scroll: false,
    shallow: true,
  });
  const schedule = isNil(nextSession)
    ? undefined
    : toSessionSchedule([], nextSession.startsAt)[0];
  const navigate = isNil(onNavigate) ? {} : { onNavigate };

  const content = (
    <div className={styles.stack}>
      <div className={styles.section}>
        <BrowsePanelHeader id={titleId} title="表示の切り替え" />
        <RadioGroup
          variant="list"
          orientation="vertical"
          aria-label="表示の切り替え"
          name="session-group"
          items={GROUPS.map(({ value, label }) => {
            const count = counts[value];
            return isNil(count)
              ? { value, label }
              : { value, label, count: { value: count, unit: '件' } };
          })}
          value={query.group}
          onValueChange={({ value }) => {
            const next = GROUPS.find((group) => group.value === value);
            if (next) void setQuery({ group: next.value });
          }}
        />
      </div>

      <Link
        href="/sessions/history"
        className={styles.historyLink}
        {...navigate}
      >
        <ClockCounterClockwise size={18} aria-hidden="true" />
        <span className={underlineLabel}>過去のセッション</span>
        <CaretRight
          size={16}
          aria-hidden="true"
          className={styles.historyArrow}
        />
      </Link>

      <Card asChild padding="none" className={styles.countdownCard}>
        <section aria-labelledby={nextTitleId}>
          <h3 id={nextTitleId} className={styles.countdownTitle}>
            次の開催まで
          </h3>
          {!isNil(nextSession) && !isNil(schedule) ? (
            <>
              <p className={styles.countdown}>
                <strong className={styles.days}>
                  {(Date.parse(schedule.date) - Date.parse(nextSession.today)) /
                    MILLISECONDS_PER_DAY}
                </strong>
                <span>日</span>
              </p>
              <time dateTime={nextSession.startsAt} className={styles.date}>
                {formatSessionDateLong(schedule.date)}
                {schedule.startTime ? ` ${schedule.startTime}〜` : null}
              </time>
              <Link
                href={{
                  pathname: `/sessions/${nextSession.gameSessionId}`,
                  search: serializeUpcomingSearchParams(query),
                }}
                className={styles.sessionLink}
                data-list-return-source={
                  variant === 'panel' ? 'next-session' : undefined
                }
                {...navigate}
              >
                <span className={underlineLabel}>
                  {nextSession.sessionName}
                </span>
              </Link>
            </>
          ) : isNextSessionError ? (
            <output className={styles.notice}>
              次の開催日程を取得できませんでした
            </output>
          ) : nextSession === undefined ? (
            // biome-ignore lint/a11y/useSemanticElements: 複数の形をまとめて読み込み状態を伝える
            <div
              className={styles.countdownSkeleton}
              role="status"
              aria-label="次の開催日程を読み込み中"
            >
              <Skeleton
                variant="rectangle"
                width={40}
                height={40}
                withA11y={false}
              />
              <Skeleton width="70%" height={16} withA11y={false} />
              <Skeleton width="86%" height={16} withA11y={false} />
            </div>
          ) : (
            <p className={styles.notice}>
              予定されているセッションはありません
            </p>
          )}
        </section>
      </Card>

      <div className={styles.section}>
        <MiniCalendar
          month={month}
          today={today}
          markedDates={markedDates}
          onPreviousMonth={onPreviousMonth}
          onNextMonth={onNextMonth}
          onDateNavigate={onNavigate}
          getDateHref={(day) => ({
            pathname: '/sessions',
            search: serializeUpcomingSearchParams({
              ...query,
              view: 'calendar',
              group:
                query.group === 'adjusting' || query.group === 'recruiting'
                  ? 'scheduled'
                  : query.group,
              month: day.slice(0, 7),
              day,
            }),
          })}
        />
        {isCalendarError ? (
          <output className={styles.notice}>
            開催日程を取得できませんでした
          </output>
        ) : null}
      </div>
    </div>
  );

  return variant === 'sheet' ? (
    content
  ) : (
    <BrowsePanel layout="filter" aria-labelledby={titleId}>
      {content}
    </BrowsePanel>
  );
};

export type { SessionsSidePanelProps };
