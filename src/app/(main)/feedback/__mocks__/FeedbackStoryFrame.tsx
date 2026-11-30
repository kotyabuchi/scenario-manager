import { PageStoryFrame } from '../../../../../.storybook/components/PageStoryFrame';
import { FeedbackShell } from '../_components/FeedbackShell';

import type { ComponentProps } from 'react';

type FeedbackStoryFrameProps = ComponentProps<typeof FeedbackShell> & {
  searchParams: string;
};

/** 一覧の Story を実画面と同じアプリと2ペインの外枠に載せる。 */
export const FeedbackStoryFrame = ({
  searchParams,
  list,
  children,
}: FeedbackStoryFrameProps) => (
  <PageStoryFrame searchParams={searchParams}>
    <FeedbackShell list={list}>{children}</FeedbackShell>
  </PageStoryFrame>
);
