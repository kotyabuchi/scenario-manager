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
        <ul className={styles.groups}>
          {GROUPS.map(({ value, label }) => {
            const count = counts[value];
            const isSelected = query.group === value;
            return (
              <li key={value}>
                <button
                  type="button"
                  className={
                    isSelected ? styles.selectedGroupButton : styles.groupButton
                  }
                  aria-pressed={isSelected}
                  onClick={() => void setQuery({ group: value })}
                >
                  <span className={underlineLabel}>{label}</span>
                  {isNil(count) ? (
                    <span className={styles.count} aria-hidden="true">
                      —
                    </span>
                  ) : (
                    <span className={styles.count}>{count}件</span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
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

      <section className={styles.section}>
        <BrowsePanelHeader title="次の開催まで" />
        <Card padding="sm" className={styles.countdownCard}>
          {!isNil(nextSession) && !isNil(schedule) ? (
            <>
              <p className={styles.countdown}>
                あと{' '}
                <strong className={styles.days}>
                  {(Date.parse(schedule.date) - Date.parse(nextSession.today)) /
                    MILLISECONDS_PER_DAY}
                </strong>
                日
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
                {nextSession.sessionName}
              </Link>
            </>
          ) : isNextSessionError ? (
            <output className={styles.notice}>
              次の開催日程を取得できませんでした
            </output>
          ) : nextSession === undefined ? (
            <output className={styles.notice}>次の開催日程を読み込み中</output>
          ) : (
            <p className={styles.notice}>
              予定されているセッションはありません
            </p>
          )}
        </Card>
      </section>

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
