'use client';

import { usePathname } from 'next/navigation';

import { SessionCard } from '../SessionCard';
import * as styles from './styles';

import type { Route } from 'next';
import type { MySessionWithRole } from '../../interface';

type SessionListProps = {
  sessions: MySessionWithRole[];
  showMeta?: boolean;
  getHref?: (session: MySessionWithRole) => Route<string>;
};

export const SessionList = ({
  sessions,
  showMeta = false,
  getHref,
}: SessionListProps) => {
  const pathname = usePathname();
  if (sessions.length === 0) {
    return null;
  }

  return (
    <div className={styles.mySessionListContainer}>
      {sessions.map((session) => {
        const href = getHref?.(session);
        const cardPathname =
          href?.split(/[?#]/, 1)[0] ?? `/sessions/${session.gameSessionId}`;

        return (
          <SessionCard
            key={session.gameSessionId}
            session={session}
            showMeta={showMeta}
            href={href}
            isSelected={pathname === cardPathname}
          />
        );
      })}
    </div>
  );
};
