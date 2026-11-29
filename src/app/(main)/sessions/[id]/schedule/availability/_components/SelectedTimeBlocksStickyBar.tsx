'use client';

import { WarningCircle } from '@phosphor-icons/react/ssr';
import Link from 'next/link';

import * as styles from './styles';
import {
  calcSelectedTimeBlocksTotalMinutes,
  formatMinutesLabel,
  getProgressStatus,
} from './timeBlockPresentation';

import { Button } from '@/components/elements/button/button';

import type { Route } from 'next';
import type { AvailabilityTimeBlockInput } from '../interface';

type SelectedTimeBlocksStickyBarProps = {
  variant?: 'submit' | 'confirm';
  timeBlocks: AvailabilityTimeBlockInput[];
  minPlaytimeMinutes: number | null;
  primaryActionLabel: string;
  onPrimaryAction?: () => void;
  primaryDisabled?: boolean;
  cancelHref?: Route<string>;
  statusText?: string | undefined;
  errorText?: string | undefined;
  sidebarToggleLabel?: string;
  onToggleSidebar?: () => void;
  sidebarOpen?: boolean;
};

export const SelectedTimeBlocksStickyBar = ({
  variant = 'submit',
  timeBlocks,
  minPlaytimeMinutes,
  primaryActionLabel,
  onPrimaryAction,
  primaryDisabled = false,
  cancelHref,
  statusText,
  errorText,
  sidebarToggleLabel,
  onToggleSidebar,
  sidebarOpen = false,
}: SelectedTimeBlocksStickyBarProps) => {
  const totalMinutes = calcSelectedTimeBlocksTotalMinutes(timeBlocks);
  const isConfirm = variant === 'confirm';
  const isUnselected = isConfirm && timeBlocks.length === 0;
  const progressStatus = isUnselected
    ? 'neutral'
    : getProgressStatus(totalMinutes, minPlaytimeMinutes);
  const confirmBadgeLabels = {
    neutral: '最低時間未設定',
    success: '最低時間達成',
    warning: '時間不足',
  };

  return (
    <section className={styles.stickyBar} aria-label="選択内容と操作">
      <div className={styles.stickyBarInner}>
        <div className={styles.stickySummary}>
          <div className={styles.stickySummaryRow} aria-live="polite">
            <div className={styles.stickySummaryText}>
              {isConfirm ? (
                <span>
                  選択中{' '}
                  <strong className={styles.stickySummaryStrong}>
                    {formatMinutesLabel(totalMinutes)}
                  </strong>
                  {minPlaytimeMinutes === null
                    ? ''
                    : ` / 最低 ${formatMinutesLabel(minPlaytimeMinutes)}`}
                </span>
              ) : (
                <>
                  <span className={styles.stickySummaryStrong}>
                    {timeBlocks.length}件 / 合計{' '}
                    {formatMinutesLabel(totalMinutes)}
                  </span>
                  <span>
                    {minPlaytimeMinutes === null
                      ? '最低プレイ時間は未設定です'
                      : `最低 ${formatMinutesLabel(minPlaytimeMinutes)} ${
                          totalMinutes >= minPlaytimeMinutes ? '達成' : '未達成'
                        }`}
                  </span>
                </>
              )}
            </div>
            <span className={styles.progressBadge({ status: progressStatus })}>
              {isConfirm
                ? isUnselected
                  ? '未選択'
                  : confirmBadgeLabels[progressStatus]
                : minPlaytimeMinutes === null
                  ? '未設定'
                  : progressStatus === 'success'
                    ? 'OK'
                    : '不足'}
            </span>
          </div>
          <output className={styles.stickyStatus} aria-live="polite">
            {statusText}
          </output>
          {errorText ? (
            <p className={styles.stickyError} role="alert">
              <WarningCircle aria-hidden="true" />
              <span>{errorText}</span>
            </p>
          ) : null}
        </div>

        <div className={styles.stickyActions}>
          {sidebarToggleLabel ? (
            <div className={styles.mobileOnly}>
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
            </div>
          ) : null}

          {cancelHref ? (
            <Button asChild variant="ghost" status="secondary" size="sm">
              <Link href={cancelHref}>キャンセル</Link>
            </Button>
          ) : null}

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
    </section>
  );
};
