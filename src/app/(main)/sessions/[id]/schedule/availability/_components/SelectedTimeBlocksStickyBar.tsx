'use client';

import * as styles from './styles';
import {
  calcSelectedTimeBlocksTotalMinutes,
  formatMinutesLabel,
  getProgressStatus,
} from './timeBlockPresentation';

import { Button } from '@/components/elements/button/button';
import { BottomNavSlotPortal } from '@/hooks/useBottomNavSlot';

import type { AvailabilityTimeBlockInput } from '../interface';

type SelectedTimeBlocksStickyBarProps = {
  timeBlocks: AvailabilityTimeBlockInput[];
  minPlaytimeMinutes: number | null;
  primaryActionLabel: string;
  onPrimaryAction?: () => void;
  primaryDisabled?: boolean;
  sidebarToggleLabel?: string;
  onToggleSidebar?: () => void;
  sidebarOpen?: boolean;
};

export const SelectedTimeBlocksStickyBar = ({
  timeBlocks,
  minPlaytimeMinutes,
  primaryActionLabel,
  onPrimaryAction,
  primaryDisabled = false,
  sidebarToggleLabel,
  onToggleSidebar,
  sidebarOpen = false,
}: SelectedTimeBlocksStickyBarProps) => {
  const totalMinutes = calcSelectedTimeBlocksTotalMinutes(timeBlocks);
  const progressStatus = getProgressStatus(totalMinutes, minPlaytimeMinutes);

  return (
    <BottomNavSlotPortal>
      <div className={styles.stickyBar}>
        <div className={styles.stickyBarInner}>
          <div className={styles.stickySummaryRow}>
            <div className={styles.stickySummaryText} aria-live="polite">
              <span className={styles.stickySummaryStrong}>
                {timeBlocks.length}件 / 合計 {formatMinutesLabel(totalMinutes)}
              </span>
              <span>
                {minPlaytimeMinutes === null
                  ? '最低プレイ時間は未設定です'
                  : `最低 ${formatMinutesLabel(minPlaytimeMinutes)} ${
                      totalMinutes >= minPlaytimeMinutes ? '達成' : '未達成'
                    }`}
              </span>
            </div>
            <span className={styles.progressBadge({ status: progressStatus })}>
              {minPlaytimeMinutes === null
                ? '未設定'
                : totalMinutes >= minPlaytimeMinutes
                  ? 'OK'
                  : '不足'}
            </span>
          </div>

          <div className={styles.stickyActions}>
            {sidebarToggleLabel ? (
              <Button
                type="button"
                variant="outline"
                status="secondary"
                onClick={onToggleSidebar}
                aria-expanded={sidebarOpen}
                size="sm"
              >
                {sidebarOpen
                  ? `${sidebarToggleLabel}を閉じる`
                  : sidebarToggleLabel}
              </Button>
            ) : (
              <div />
            )}

            <Button
              type="button"
              status="primary"
              onClick={onPrimaryAction}
              disabled={primaryDisabled}
              size="sm"
            >
              {primaryActionLabel}
            </Button>
          </div>
        </div>
      </div>
    </BottomNavSlotPortal>
  );
};
