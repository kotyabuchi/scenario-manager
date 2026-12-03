'use client';

import { useId, useState } from 'react';

import { userDetailSections } from '../sections';
import { PlayHistoryRow } from './PlayHistoryRow';
import * as styles from './styles';

import { browseDetailSectionTitle } from '@/components/blocks/BrowsePanel';
import { ToggleGroup } from '@/components/elements/toggle-group';
import { ParticipantTypes } from '@/db/enum';

import type { UserViewModel } from '../viewModel';

type PlayHistorySectionProps = Pick<UserViewModel, 'playHistory'>;

const ROLE_OPTIONS = [
  { value: 'all', item: 'すべて', label: 'すべて' },
  { value: ParticipantTypes.KEEPER.shortLabel, item: 'GM', label: 'GM' },
  { value: ParticipantTypes.PLAYER.shortLabel, item: 'PL', label: 'PL' },
];

/** 役割で表示を切り替え、該当する記録を開催年月ごとに表示する。 */
export const PlayHistorySection = ({
  playHistory,
}: PlayHistorySectionProps) => {
  const headingId = useId();
  const [role, setRole] = useState('all');
  const { id, label } = userDetailSections.history;
  const groups =
    role === 'all'
      ? playHistory
      : playHistory
          .map(({ heading, records }) => ({
            heading,
            records: records.filter((record) => record.role === role),
          }))
          .filter(({ records }) => records.length > 0);

  const history =
    groups.length > 0 ? (
      <div className={styles.history_groups}>
        {groups.map(({ heading, records }) => {
          const monthHeadingId = `${headingId}-${heading}`;
          return (
            <section
              key={heading}
              aria-labelledby={monthHeadingId}
              className={styles.history_month}
            >
              <h3 id={monthHeadingId} className={styles.history_monthHeading}>
                {heading}
              </h3>
              <ul className={styles.history_list}>
                {records.map((record) => (
                  <PlayHistoryRow key={record.gameSessionId} record={record} />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    ) : (
      <p className={styles.section_empty}>
        この役割で遊んだセッションはまだありません。
      </p>
    );

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={styles.history_section}
    >
      <h2 id={headingId} className={browseDetailSectionTitle}>
        {label}
      </h2>
      <ToggleGroup
        aria-label="役割で絞り込む"
        itemWidth="hug"
        items={ROLE_OPTIONS}
        value={role}
        onValueChange={({ value }) => {
          // 選択中の項目をもう一度押しても、未選択にはしない
          if (ROLE_OPTIONS.some((option) => option.value === value)) {
            setRole(value);
          }
        }}
      />
      <div className={styles.history_body}>{history}</div>
    </section>
  );
};
