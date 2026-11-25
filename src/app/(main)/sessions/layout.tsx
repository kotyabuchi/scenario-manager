import { SessionWorkspace } from './_components/SessionWorkspace/SessionWorkspace';

import type { ReactNode } from 'react';
export default function SessionsLayout({
  children,
  detail,
}: {
  children: ReactNode;
  detail: ReactNode;
}) {
  return (
    <SessionWorkspace basePath="/sessions" detail={detail}>
      {children}
    </SessionWorkspace>
  );
}
