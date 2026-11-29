'use client';

import { useId } from 'react';

import { calendarLegendItems } from './calendarDays';
import * as styles from './styles';

import {
  BrowsePanel,
  BrowsePanelHeader,
} from '@/components/blocks/BrowsePanel';
import { ScheduleCalendar } from '@/components/blocks/ScheduleCalendar/ScheduleCalendar';
import { calendarLevel } from '@/components/blocks/ScheduleCalendar/styles';

import type { ComponentProps } from 'react';

type BaseAvailabilityCalendarProps = {
  selectedDate: Date | null;
  onSelectDate: (date: Date | null) => void;
  days: NonNullable<ComponentProps<typeof ScheduleCalendar>['days']>;
  legend: keyof typeof calendarLegendItems;
  disabled?: Date[] | ((date: Date) => boolean);
  title?: string;
  helperText?: string;
};

export const BaseAvailabilityCalendar = ({
  selectedDate,
  onSelectDate,
  days,
  legend,
  disabled,
  title = 'カレンダー',
  helperText,
}: BaseAvailabilityCalendarProps) => {
  const headingId = useId();
  const content = (
    <div className={styles.calendarShell}>
      {legend === 'confirm' ? (
        <BrowsePanelHeader
          id={headingId}
          title={title}
          {...(helperText ? { description: helperText } : {})}
        />
      ) : (
        <div>
          <p className={styles.cardTitle}>{title}</p>
          {helperText ? (
            <p className={styles.timeBlockListItemSub}>{helperText}</p>
          ) : null}
        </div>
      )}

      <ul
        className={styles.calendarLegend}
        aria-label={
          legend === 'confirm'
            ? '参加できる必須参加者の凡例'
            : 'スケジュールの凡例'
        }
      >
        {Object.values(calendarLegendItems[legend]).map(({ level, label }) => (
          <li key={level} className={styles.legendItem}>
            <span
              className={`${styles.legendSwatch} ${calendarLevel({ level })}`}
              aria-hidden="true"
            />
            {label}
          </li>
        ))}
      </ul>

      <ScheduleCalendar
        selectedDates={selectedDate ? [selectedDate] : []}
        onSelect={(dates) => onSelectDate(dates[0] ?? null)}
        multiple={false}
        days={days}
        {...(disabled ? { disabled } : {})}
      />
    </div>
  );

  if (legend === 'confirm') {
    return <BrowsePanel aria-labelledby={headingId}>{content}</BrowsePanel>;
  }
  return content;
};
