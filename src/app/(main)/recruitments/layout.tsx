import { SessionWorkspace } from '../sessions/_components/SessionWorkspace/SessionWorkspace';

import type { ReactNode } from 'react';
export default function RecruitmentsLayout({
  children,
  detail,
}: {
  children: ReactNode;
  detail: ReactNode;
}) {
  return (
    <SessionWorkspace basePath="/recruitments" detail={detail}>
      {children}
    </SessionWorkspace>
  );
}
