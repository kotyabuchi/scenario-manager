'use client';

import { useOptimistic, useState, useTransition } from 'react';
import { format } from 'date-fns';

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

const toTimeBlockInput = (
  block: AvailabilityTimeBlockInput,
): AvailabilityTimeBlockInput => ({
  startAt: new Date(block.startAt).toISOString(),
  endAt: new Date(block.endAt).toISOString(),
});

export const SubmitAvailabilityWorkspace = ({
  workspaceData,
  cancelHref,
  onSaveTimeBlocks,
}: SubmitAvailabilityWorkspaceProps) => {
  const [savedSchedule, setSavedSchedule] = useState(() => ({
    timeBlocks: sortTimeBlocksByStart(
      workspaceData.myAvailabilityTimeBlocks.map(toTimeBlockInput),
    ),
    submittedAt: workspaceData.myLastSubmittedAt,
  }));
  const [optimisticTimeBlocks, setOptimisticTimeBlocks] = useOptimistic(
    savedSchedule.timeBlocks,
  );
  const [draftTimeBlocks, setDraftTimeBlocks] = useState(
    savedSchedule.timeBlocks,
  );
  const [selectedDate, setSelectedDate] = useState(() =>
    savedSchedule.timeBlocks[0]
      ? new Date(savedSchedule.timeBlocks[0].startAt)
      : new Date(),
  );
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<Result<string, string>>();
  const [isPending, startTransition] = useTransition();

  const isDirty =
    draftTimeBlocks.length !== optimisticTimeBlocks.length ||
    !optimisticTimeBlocks.every((block, index) => {
      const draftBlock = draftTimeBlocks[index];
      return draftBlock && isSameTimeBlock(block, draftBlock);
    });
  const submittedStatus = savedSchedule.submittedAt
    ? `${format(new Date(savedSchedule.submittedAt), 'M月d日')}に提出済み`
    : '未提出';
  const statusText = saveFeedback?.success
    ? saveFeedback.data
    : !saveFeedback && !isPending
      ? isDirty
        ? '未保存の変更があります'
        : submittedStatus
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

  const toggleTimeBlock = (block: AvailabilityTimeBlockInput) => {
    const normalizedBlock = toTimeBlockInput(block);
    if (
      draftTimeBlocks.some((current) =>
        isSameTimeBlock(current, normalizedBlock),
      )
    ) {
      setDraftTimeBlocks((current) =>
        current.filter((item) => !isSameTimeBlock(item, normalizedBlock)),
      );
      setSaveFeedback(undefined);
      return { ok: true as const };
    }
    return addTimeBlock(normalizedBlock);
  };

  const handleSave = () => {
    if (!isDirty || isPending || !onSaveTimeBlocks) return;

    setSaveFeedback(undefined);
    startTransition(async () => {
      setOptimisticTimeBlocks(draftTimeBlocks);
      try {
        const result = await onSaveTimeBlocks(draftTimeBlocks);
        if (!result.success) {
          setSaveFeedback(err(result.error.message));
          return;
        }
        setSavedSchedule({
          timeBlocks: draftTimeBlocks,
          submittedAt: result.data[0]?.updatedAt ?? null,
        });
      } catch {
        setSaveFeedback(err('再度お試しください。'));
        return;
      }

      markSessionListsDirty();
      setSaveFeedback(ok('スケジュールを保存しました。'));
    });
  };

  return (
    <AvailabilityWorkspaceLayout
      variant="submit"
      mobileSidebarTitle="他の人のスケジュール"
      mobileSidebarOpen={mobileSidebarOpen}
      onMobileSidebarOpenChange={setMobileSidebarOpen}
      calendarSection={
        <BaseAvailabilityCalendar
          selectedDate={selectedDate}
          onSelectDate={(date) => {
            if (date) setSelectedDate(date);
          }}
          days={days}
          legend="submit"
          title="スケジュールカレンダー"
        />
      }
      selectedTimeBlocksSection={
        <div className={styles.sectionStack} aria-busy={isPending}>
          <AvailabilityTimeBlockEditor
            variant="submit"
            selectedDate={selectedDate}
            onAddTimeBlock={addTimeBlock}
            disabled={isPending}
          />
          <hr className={styles.sectionDivider} />
          <SelectedTimeBlocksPanel
            variant="submit"
            timeBlocks={draftTimeBlocks}
            minPlaytimeMinutes={workspaceData.minPlaytimeMinutes}
            disabled={isPending}
            onRemoveTimeBlock={(index) => {
              setDraftTimeBlocks((prev) =>
                prev.filter((_, currentIndex) => currentIndex !== index),
              );
              setSaveFeedback(undefined);
            }}
          />
        </div>
      }
      sidebarSection={
        <SubmitSidebarContent
          key={format(selectedDate, 'yyyy-MM-dd')}
          selectedDate={selectedDate}
          members={workspaceData.members}
          myTimeBlocks={draftTimeBlocks}
          otherUserTimeBlocks={workspaceData.otherUserAvailabilityTimeBlocks}
          onClickTimeBlock={toggleTimeBlock}
          disabled={isPending}
        />
      }
      stickyBar={
        <SelectedTimeBlocksStickyBar
          variant="submit"
          timeBlocks={draftTimeBlocks}
          minPlaytimeMinutes={workspaceData.minPlaytimeMinutes}
          primaryActionLabel={isPending ? '保存中...' : '提出を保存'}
          onPrimaryAction={handleSave}
          primaryDisabled={isPending || !isDirty || !onSaveTimeBlocks}
          cancelHref={cancelHref}
          statusText={statusText}
          errorText={errorText}
          sidebarToggleLabel="他の人のスケジュール"
          onToggleSidebar={() => setMobileSidebarOpen((open) => !open)}
          sidebarOpen={mobileSidebarOpen}
        />
      }
    />
  );
};
