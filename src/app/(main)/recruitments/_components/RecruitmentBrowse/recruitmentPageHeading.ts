import type { ComponentProps } from 'react';
import type { SessionPagePanel } from '../../../sessions/_components/SessionPagePanel';

export const RECRUITMENT_PAGE_HEADING = {
  title: '募集',
  description: '参加するセッションを見つける',
  createAction: {
    href: '/sessions/new',
    label: 'セッションを募集',
    compactLabel: '募集作成',
  },
} satisfies Pick<
  ComponentProps<typeof SessionPagePanel>,
  'title' | 'description' | 'createAction'
>;
