'use client';

import { useOptimistic, useState, useTransition } from 'react';
import { isSameDay } from 'date-fns';

import { AvailabilityTimeBlockEditor } from './AvailabilityTimeBlockEditor';
import { AvailabilityWorkspaceLayout } from './AvailabilityWorkspaceLayout';
import { BaseAvailabilityCalendar } from './BaseAvailabilityCalendar';
import { buildSubmitCalendarDays } from './calendarDays';
import { SelectedTimeBlocksPanel } from './SelectedTimeBlocksPanel';
import { SelectedTimeBlocksStickyBar } from './SelectedTimeBlocksStickyBar';
import { SubmitSidebarContent } from './SubmitSidebarContent';
import * as styles from './styles';

import { markSessionListsDirty } from '@/app/(main)/sessions/listQueries';
import {
  isOverlappingTimeBlock,
  isSameTimeBlock,
  sortTimeBlocksByStart,
} from '@/lib/availability/timeBlockUtils';
import { err, ok, type Result } from '@/types/result';

import type { Route } from 'next';
import type {
  AvailabilityTimeBlockInput,
  AvailabilityTimeBlockRow,
  AvailabilityWorkspaceData,
} from '../interface';

type SubmitAvailabilityWorkspaceProps = {
  workspaceData: AvailabilityWorkspaceData;
  cancelHref: Route<string>;
  onSaveTimeBlocks?:
    | ((
        timeBlocks: AvailabilityTimeBlockInput[],
      ) =>
        | Promise<Result<AvailabilityTimeBlockRow[]>>
        | Result<AvailabilityTimeBlockRow[]>)
    | undefined;
};

const validateNonOverlappingInsert = (
  currentTimeBlocks: AvailabilityTimeBlockInput[],
  nextTimeBlock: AvailabilityTimeBlockInput,
): Result<AvailabilityTimeBlockInput[]> => {
  const hasOverlapOrDuplicate = currentTimeBlocks.some(
    (block) =>
      isSameTimeBlock(block, nextTimeBlock) ||
      isOverlappingTimeBlock(block, nextTimeBlock),
  );
  if (hasOverlapOrDuplicate) {
    return err(new Error('既存のスケジュールと時間が重複しています'));
  }

  return {
    success: true,
    data: sortTimeBlocksByStart([...currentTimeBlocks, nextTimeBlock]),
  };
};

export const SubmitAvailabilityWorkspace = ({
  workspaceData,
  cancelHref,
  onSaveTimeBlocks,
}: SubmitAvailabilityWorkspaceProps) => {
  const serverTimeBlocks = sortTimeBlocksByStart(
    workspaceData.myAvailabilityTimeBlocks.map((block) => ({
      startAt: block.startAt,
      endAt: block.endAt,
    })),
  );
  const [, setOptimisticTimeBlocks] = useOptimistic(serverTimeBlocks);
  const [draftTimeBlocks, setDraftTimeBlocks] =
    useState<AvailabilityTimeBlockInput[]>(serverTimeBlocks);
  const [selectedDate, setSelectedDate] = useState<Date | null>(
    serverTimeBlocks[0] ? new Date(serverTimeBlocks[0].startAt) : new Date(),
  );
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<Result<string, string>>();
  const [isPending, startTransition] = useTransition();

  const isDirty =
    draftTimeBlocks.length !== serverTimeBlocks.length ||
    draftTimeBlocks.some(
      (block, index) =>
        !serverTimeBlocks[index] ||
        !isSameTimeBlock(block, serverTimeBlocks[index]),
    );
  const statusText = saveFeedback?.success
    ? saveFeedback.data
    : !saveFeedback && isDirty
      ? '未保存の変更があります'
      : undefined;
  const errorText =
    saveFeedback?.success === false
      ? `スケジュールを保存できませんでした。${saveFeedback.error}`
      : undefined;

  const days = buildSubmitCalendarDays(
    draftTimeBlocks,
    workspaceData.otherUserAvailabilityTimeBlocks,
  );

  const addTimeBlock = (block: AvailabilityTimeBlockInput) => {
    const result = validateNonOverlappingInsert(draftTimeBlocks, block);
    if (!result.success) {
      return { ok: false as const, message: result.error.message };
    }

    setDraftTimeBlocks(result.data);
    setSelectedDate(new Date(block.startAt));
    setSaveFeedback(undefined);
    return { ok: true as const };
  };

  /** サイドバーからのクリック: 既存なら解除、なければ追加 */
  const toggleTimeBlock = (block: AvailabilityTimeBlockInput) => {
    const exactExists = draftTimeBlocks.some((b) => isSameTimeBlock(b, block));
    if (exactExists) {
      setDraftTimeBlocks((prev) =>
        sortTimeBlocksByStart(prev.filter((b) => !isSameTimeBlock(b, block))),
      );
      setSaveFeedback(undefined);
      return;
    }
    addTimeBlock(block);
  };

  const handleSave = () => {
    if (!isDirty) {
      return;
    }

    if (!onSaveTimeBlocks) {
      setSaveFeedback(ok('Storybookモードのため保存は実行していません。'));
      return;
    }

    setSaveFeedback(undefined);
    startTransition(async () => {
      setOptimisticTimeBlocks(draftTimeBlocks);
      try {
        const result = await onSaveTimeBlocks(draftTimeBlocks);
        if (!result.success) {
          setSaveFeedback(err(result.error.message));
          return;
        }
      } catch {
        setSaveFeedback(err('再度お試しください。'));
        return;
      }
      markSessionListsDirty();
      setSaveFeedback(ok('スケジュールを保存しました。'));
    });
  };

  const selectedDateTimeBlockCount = selectedDate
    ? draftTimeBlocks.filter((block) => isSameDay(block.startAt, selectedDate))
        .length
    : draftTimeBlocks.length;

  const sidebarContent = (
    <SubmitSidebarContent
      myTimeBlocks={draftTimeBlocks}
      otherUserTimeBlocks={workspaceData.otherUserAvailabilityTimeBlocks}
      onClickTimeBlock={toggleTimeBlock}
    />
  );

  return (
    <AvailabilityWorkspaceLayout
      mobileSidebarTitle="他の人のスケジュール"
      mobileSidebarOpen={mobileSidebarOpen}
      onMobileSidebarOpenChange={setMobileSidebarOpen}
      calendarSection={
        <BaseAvailabilityCalendar
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          days={days}
          legend="submit"
          title="スケジュールカレンダー"
          helperText="選択日の他ユーザーのスケジュールを右側で確認し、同じ時間帯をクリックで追加できます。"
        />
      }
      selectedTimeBlocksSection={
        <div className={styles.sectionStack}>
          <AvailabilityTimeBlockEditor
            selectedDate={selectedDate}
            onAddTimeBlock={addTimeBlock}
            disabled={isPending}
          />
          <div
            className={styles.pendingSection({ pending: isPending })}
            aria-busy={isPending}
          >
            <SelectedTimeBlocksPanel
              title="自分のスケジュール"
              timeBlocks={draftTimeBlocks}
              minPlaytimeMinutes={workspaceData.minPlaytimeMinutes}
              emptyMessage="まだスケジュールがありません。右側からコピーするか、上のフォームで追加してください。"
              onRemoveTimeBlock={(index) => {
                setDraftTimeBlocks((prev) =>
                  prev.filter((_, currentIndex) => currentIndex !== index),
                );
                setSaveFeedback(undefined);
              }}
            />
          </div>
        </div>
      }
      sidebarSection={sidebarContent}
      stickyBar={
        <SelectedTimeBlocksStickyBar
          timeBlocks={draftTimeBlocks}
          minPlaytimeMinutes={workspaceData.minPlaytimeMinutes}
          primaryActionLabel={isPending ? '保存中...' : '提出を保存'}
          onPrimaryAction={handleSave}
          primaryDisabled={isPending || !isDirty}
          cancelHref={cancelHref}
          statusText={statusText}
          errorText={errorText}
          sidebarToggleLabel={`他の人のスケジュール (${selectedDateTimeBlockCount})`}
          onToggleSidebar={() => setMobileSidebarOpen((open) => !open)}
          sidebarOpen={mobileSidebarOpen}
        />
      }
    />
  );
};
