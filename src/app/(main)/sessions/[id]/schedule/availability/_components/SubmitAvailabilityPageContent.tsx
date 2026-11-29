import * as styles from '../styles';
import { SubmitAvailabilityWorkspace } from './SubmitAvailabilityWorkspace';

import { PageHeader } from '@/components/blocks/PageHeader';

import type { ComponentProps } from 'react';

type SubmitAvailabilityPageContentProps = ComponentProps<
  typeof SubmitAvailabilityWorkspace
>;

export const SubmitAvailabilityPageContent = (
  props: SubmitAvailabilityPageContentProps,
) => (
  <div className={styles.mainContent}>
    <PageHeader
      backHref={props.cancelHref}
      backLabel={props.workspaceData.sessionName}
      title="スケジュールの提出"
      description="参加できる時間を出すと、GMが日程を決めやすくなります"
    />
    <SubmitAvailabilityWorkspace {...props} />
  </div>
);
