import { SessionDetailContent } from './SessionDetailContent';

import type { Route } from 'next';
import type { ComponentProps } from 'react';

type SessionDetailPageContentProps = Omit<
  ComponentProps<typeof SessionDetailContent>,
  'backHref'
> & { backHref: Route };

/** 詳細の直接表示と一覧内表示で共通の戻る導線。 */
export const SessionDetailPageContent = ({
  backHref,
  ...props
}: SessionDetailPageContentProps) => (
  <SessionDetailContent {...props} backHref={backHref} />
);
