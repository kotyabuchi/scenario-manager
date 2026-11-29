import { useState } from 'react';
import { format } from 'date-fns';

import { AvailabilityWorkspaceLayout } from './AvailabilityWorkspaceLayout';
import { BaseAvailabilityCalendar } from './BaseAvailabilityCalendar';
import { SelectedTimeBlocksPanel } from './SelectedTimeBlocksPanel';
import { SelectedTimeBlocksStickyBar } from './SelectedTimeBlocksStickyBar';
import * as styles from './styles';

import { BottomNavSlotProvider } from '@/hooks/useBottomNavSlot';

import type { Meta, StoryObj } from '@storybook/react';
import type { ScheduleCalendarDay } from '@/components/blocks/ScheduleCalendar';
import type { AvailabilityTimeBlockInput } from '../interface';

const makeDate = (offsetDays: number): Date => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + offsetDays);
  return date;
};

const toIso = (date: Date, hour: number): string => {
  const next = new Date(date);
  next.setHours(hour, 0, 0, 0);
  return next.toISOString();
};

const toIsoWithDayOffset = (
  date: Date,
  dayOffset: number,
  hour: number,
): string => {
  const next = new Date(date);
  next.setDate(next.getDate() + dayOffset);
  next.setHours(hour, 0, 0, 0);
  return next.toISOString();
};

const sidebarContent = (title: string) => (
  <div className={styles.selectedTimeBlocksPanel}>
    <p className={styles.cardTitle}>{title}</p>
    <div className={styles.timeBlockList}>
      <div className={styles.timeBlockListItem}>
        <div className={styles.timeBlockListItemMain}>
          <p className={styles.timeBlockListItemLabel}>3/1(土) 12:00 - 15:00</p>
          <p className={styles.timeBlockListItemSub}>PL 田中 / 3時間</p>
        </div>
      </div>
      <div className={styles.timeBlockListItem}>
        <div className={styles.timeBlockListItemMain}>
          <p className={styles.timeBlockListItemLabel}>3/1(土) 18:00 - 22:00</p>
          <p className={styles.timeBlockListItemSub}>PL 鈴木 / 4時間</p>
        </div>
      </div>
      <div className={styles.emptyState}>
        ここに提出UIでは他ユーザースケジュール、確定UIではおすすめ候補一覧を表示します。
      </div>
    </div>
  </div>
);

const meta = {
  title: 'Pages/Sessions/日程調整/Components/AvailabilityWorkspaceLayout',
  component: AvailabilityWorkspaceLayout,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [
    (Story) => (
      <BottomNavSlotProvider>
        <div
          style={{
            minHeight: '100vh',
            padding: 24,
            background: '#f4f7f9',
          }}
        >
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            <Story />
          </div>
        </div>
      </BottomNavSlotProvider>
    ),
  ],
} satisfies Meta<typeof AvailabilityWorkspaceLayout>;

export default meta;

type Story = StoryObj<typeof meta>;

export const ConfirmLikeLayout: Story = {
  args: {
    calendarSection: null,
    selectedTimeBlocksSection: null,
    desktopSidebarSection: null,
    mobileSidebarSection: null,
    mobileSidebarTitle: 'おすすめ候補',
    mobileSidebarOpen: false,
    onMobileSidebarOpenChange: () => {},
  },
  render: () => {
    const [selectedDate, setSelectedDate] = useState<Date | null>(makeDate(3));
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
    const [timeBlocks, setTimeBlocks] = useState<AvailabilityTimeBlockInput[]>(
      () => {
        const base = makeDate(3);
        return [
          {
            startAt: toIso(base, 12),
            endAt: toIso(base, 15),
          },
          {
            startAt: toIso(base, 18),
            endAt: toIso(base, 22),
          },
          {
            startAt: toIsoWithDayOffset(base, 1, 21),
            endAt: toIsoWithDayOffset(base, 2, 1),
          },
        ];
      },
    );

    const days: Record<string, ScheduleCalendarDay> = {
      [format(makeDate(3), 'yyyy-MM-dd')]: {
        level: 3,
        lines: ['12:00–15:00', '18:00–22:00'],
        caption: '4/4',
        label: '全員 必須参加者4/4人が参加可能',
      },
      [format(makeDate(5), 'yyyy-MM-dd')]: {
        level: 1,
        caption: '1/4',
        label: '1人以上 必須参加者1/4人が参加可能',
      },
    };

    return (
      <AvailabilityWorkspaceLayout
        mobileSidebarTitle="おすすめ候補"
        mobileSidebarOpen={mobileSidebarOpen}
        onMobileSidebarOpenChange={setMobileSidebarOpen}
        calendarSection={
          <BaseAvailabilityCalendar
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            days={days}
            legend="confirm"
            title="日程確定カレンダー"
            helperText="日ごとに参加できる必須参加者の人数を確認できます。"
          />
        }
        selectedTimeBlocksSection={
          <SelectedTimeBlocksPanel
            title="選択中の日程"
            timeBlocks={timeBlocks}
            minPlaytimeMinutes={360}
            onRemoveTimeBlock={(index) =>
              setTimeBlocks((prev) => prev.filter((_, i) => i !== index))
            }
          />
        }
        desktopSidebarSection={sidebarContent('おすすめ一覧')}
        mobileSidebarSection={sidebarContent('おすすめ一覧')}
        stickyBar={
          <SelectedTimeBlocksStickyBar
            timeBlocks={timeBlocks}
            minPlaytimeMinutes={360}
            primaryActionLabel="確定する"
            onPrimaryAction={() => {}}
            sidebarToggleLabel="おすすめを表示"
            onToggleSidebar={() => setMobileSidebarOpen((open) => !open)}
            sidebarOpen={mobileSidebarOpen}
          />
        }
      />
    );
  },
};
