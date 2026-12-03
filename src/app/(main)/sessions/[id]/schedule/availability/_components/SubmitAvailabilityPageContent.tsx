import { SubmitAvailabilityWorkspace } from './SubmitAvailabilityWorkspace';

import type { ComponentProps } from 'react';

type SubmitAvailabilityPageContentProps = Omit<
  ComponentProps<typeof SubmitAvailabilityWorkspace>,
  'heading'
>;

export const SubmitAvailabilityPageContent = (
  props: SubmitAvailabilityPageContentProps,
) => (
  <SubmitAvailabilityWorkspace
    {...props}
    heading={{
      backHref: props.cancelHref,
      sessionName: props.workspaceData.sessionName,
      title: 'スケジュールの提出',
      description: '参加できる時間を出すと、GMが日程を決めやすくなります',
    }}
  />
);
