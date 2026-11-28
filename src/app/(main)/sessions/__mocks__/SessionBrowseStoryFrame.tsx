import { PageStoryFrame } from '../../../../../.storybook/components/PageStoryFrame';
import { SessionBrowseShell } from '../_components/SessionBrowseShell/SessionBrowseShell';

import type { ComponentProps } from 'react';

type SessionBrowseStoryFrameProps = ComponentProps<
  typeof SessionBrowseShell
> & {
  user: Exclude<ComponentProps<typeof PageStoryFrame>['user'], undefined>;
};

/** ページ全体の Story で共通レイアウトとセッションの2ペインを組み合わせる。 */
export const SessionBrowseStoryFrame = ({
  basePath,
  user,
  list,
  children,
}: SessionBrowseStoryFrameProps) => (
  <PageStoryFrame user={user}>
    <SessionBrowseShell basePath={basePath} list={list}>
      {children}
    </SessionBrowseShell>
  </PageStoryFrame>
);
