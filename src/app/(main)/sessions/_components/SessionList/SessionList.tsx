'use client';

import { usePathname } from 'next/navigation';

import { SessionCard } from '../SessionCard';
import * as styles from './styles';

import type { Route } from 'next';
import type { ComponentProps } from 'react';
import type { MySessionWithRole, NextUpcomingSession } from '../../interface';

type SessionListProps = {
  sessions: ComponentProps<typeof SessionCard>['session'][];
  showMeta?: boolean;
  getHref?: (session: MySessionWithRole) => Route<string>;
  nextSession?: NextUpcomingSession | null | undefined;
};

export const SessionList = ({
  sessions,
  showMeta = false,
  getHref,
  nextSession,
}: SessionListProps) => {
  const pathname = usePathname();
  if (sessions.length === 0) {
    return null;
  }

  return (
    <div className={styles.list_container}>
      <div className={styles.list_grid}>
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
              nextStartsAt={
                nextSession?.gameSessionId === session.gameSessionId
                  ? nextSession.startsAt
                  : undefined
              }
            />
          );
        })}
      </div>
    </div>
  );
};
