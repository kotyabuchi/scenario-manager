import { ConfirmAvailabilityWorkspace } from '../../availability/_components/ConfirmAvailabilityWorkspace';
import { formatScheduleSubmissionSummary } from '../formatScheduleSubmissionSummary';

import type { ComponentProps } from 'react';

type ScheduleConfirmContentProps = Omit<
  ComponentProps<typeof ConfirmAvailabilityWorkspace>,
  'heading'
>;

/** 日程の確定ページの見出しと作業面を表示する。 */
export const ScheduleConfirmContent = (props: ScheduleConfirmContentProps) => (
  <ConfirmAvailabilityWorkspace
    {...props}
    heading={{
      backHref: props.cancelHref,
      sessionName: props.workspaceData.sessionName,
      title: '日程を確定する',
      description: formatScheduleSubmissionSummary(props.workspaceData.members),
    }}
  />
);
