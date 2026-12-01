import { useId, useMemo } from 'react';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';

import { buildDayTimeline, commonLaneName } from './buildDayTimeline';
import * as styles from './styles';

import {
  BrowsePanel,
  BrowsePanelHeader,
} from '@/components/blocks/BrowsePanel';

import type { CSSProperties } from 'react';
import type { BuildDayTimelineInput } from './buildDayTimeline';

type DayTimelineProps = BuildDayTimelineInput;

type TimelineScaleStyle = CSSProperties & {
  '--day-timeline-tick-count': number;
};

type TimelineBarStyle = CSSProperties & {
  '--day-timeline-bar-left': string;
  '--day-timeline-bar-width': string;
};

/** 選んだ日に参加できる時間を、全員の共通部分と参加者ごとの帯で表示する。 */
export const DayTimeline = ({ date, members, blocks }: DayTimelineProps) => {
  const headingId = useId();
  const dateLabel = format(date, 'M月d日（EEE）', { locale: ja });
  const { ticks, commonBars, lanes } = useMemo(
    () => buildDayTimeline({ date, members, blocks }),
    [date, members, blocks],
  );
  const scaleStyle: TimelineScaleStyle = {
    '--day-timeline-tick-count': ticks.length,
  };
  const hasRequiredMembers = members.some(({ isRequired }) => isRequired);
  const rows = [
    {
      id: 'common',
      name: commonLaneName,
      roleLabel: undefined,
      tone: 'common' as const,
      bars: commonBars,
      emptyMessage: hasRequiredMembers
        ? '全員がそろう時間はありません'
        : '必須参加者がいません',
    },
    ...lanes.map(({ member, roleLabel, bars }) => ({
      id: member.userId,
      name: member.userName,
      roleLabel,
      tone: member.isRequired ? ('required' as const) : ('spectator' as const),
      bars,
      emptyMessage: member.hasSubmitted
        ? 'この日は参加できません'
        : 'まだ提出していません',
    })),
  ];

  return (
    <BrowsePanel aria-labelledby={headingId}>
      <BrowsePanelHeader
        id={headingId}
        title={`${dateLabel}の参加できる時間`}
        {...(hasRequiredMembers
          ? { description: '濃い帯は全員がそろう時間' }
          : {})}
      />
      <section
        aria-label="参加できる時間の一覧"
        className={styles.dayTimeline_scroll}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: スクロール可能な領域にキーボードアクセスを提供
        tabIndex={0}
      >
        <div
          className={styles.dayTimeline_chart}
          // biome-ignore lint/plugin: 実行時の目盛り数を CSS 変数で注入する
          style={scaleStyle}
        >
          <div aria-hidden="true" className={styles.dayTimeline_row}>
            <span className={styles.dayTimeline_rowLabel} />
            <div className={styles.dayTimeline_ticks}>
              {ticks.map(({ minute, label }) => (
                <span key={minute} className={styles.dayTimeline_tick}>
                  {label}
                </span>
              ))}
            </div>
          </div>
          <ul className={styles.dayTimeline_lanes}>
            {rows.map(({ id, name, roleLabel, tone, bars, emptyMessage }) => (
              <li key={id} className={styles.dayTimeline_row}>
                <span className={styles.dayTimeline_rowLabel}>
                  {name}
                  {roleLabel ? (
                    <>
                      {' '}
                      <span className={styles.dayTimeline_role}>
                        {roleLabel}
                      </span>
                    </>
                  ) : null}
                </span>
                <div className={styles.dayTimeline_track}>
                  {bars.length === 0 ? (
                    <span className={styles.dayTimeline_empty}>
                      {emptyMessage}
                    </span>
                  ) : (
                    bars.map(({ start, end, label, left, width }) => {
                      const position: TimelineBarStyle = {
                        '--day-timeline-bar-left': `${left}%`,
                        '--day-timeline-bar-width': `${width}%`,
                      };

                      return (
                        <span
                          key={`${start}-${end}`}
                          role="img"
                          aria-label={label}
                          className={styles.dayTimeline_bar({ tone })}
                          // biome-ignore lint/plugin: 実行時の位置と幅の割合を CSS 変数で注入する
                          style={position}
                        />
                      );
                    })
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </BrowsePanel>
  );
};

export type { DayTimelineProps };
