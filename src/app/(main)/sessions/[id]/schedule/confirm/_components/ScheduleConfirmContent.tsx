import { ConfirmAvailabilityWorkspace } from '../../availability/_components/ConfirmAvailabilityWorkspace';
import { formatScheduleSubmissionSummary } from '../formatScheduleSubmissionSummary';
import * as styles from '../styles';

import { PageHeader } from '@/components/blocks/PageHeader';

import type { ComponentProps } from 'react';

type ScheduleConfirmContentProps = ComponentProps<
  typeof ConfirmAvailabilityWorkspace
>;

/** 日程の確定ページの見出しと作業面を表示する。 */
export const ScheduleConfirmContent = (props: ScheduleConfirmContentProps) => (
  <div className={styles.mainContent}>
    <PageHeader
      backHref={props.cancelHref}
      backLabel={props.workspaceData.sessionName}
      title="日程を確定する"
      description={formatScheduleSubmissionSummary(props.workspaceData.members)}
    />
    <ConfirmAvailabilityWorkspace {...props} />
  </div>
);
