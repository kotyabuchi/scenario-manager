import { stickySummaryStrong } from '../styles';
import {
  calcSelectedTimeBlocksTotalMinutes,
  formatMinutesLabel,
} from '../timeBlockPresentation';
import { WorkspaceStickyBar } from '../WorkspaceStickyBar';

import type { ComponentProps } from 'react';
import type { AvailabilityTimeBlockInput } from '../../interface';

type SubmitWorkspaceStickyBarProps = Omit<
  ComponentProps<typeof WorkspaceStickyBar>,
  'summary'
> & {
  timeBlocks: AvailabilityTimeBlockInput[];
};

export const SubmitWorkspaceStickyBar = ({
  timeBlocks,
  ...barProps
}: SubmitWorkspaceStickyBarProps) => {
  const totalMinutes = calcSelectedTimeBlocksTotalMinutes(timeBlocks);

  return (
    <WorkspaceStickyBar
      {...barProps}
      summary={
        <div className={stickySummaryStrong} aria-live="polite">
          合計 {formatMinutesLabel(totalMinutes)} / {timeBlocks.length}件
        </div>
      }
    />
  );
};
