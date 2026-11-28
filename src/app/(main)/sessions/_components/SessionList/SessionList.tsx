'use client';

import { usePathname } from 'next/navigation';

import { SessionCard } from '../SessionCard';
import * as styles from './styles';

import type { Route } from 'next';
import type { MySessionWithRole, PublicSession } from '../../interface';

type PublicSessionListProps = {
  sessions: PublicSession[];
  variant: 'public';
  getHref?: (session: PublicSession) => Route<string>;
};

type MySessionListProps = {
  sessions: MySessionWithRole[];
  variant: 'my';
  showMeta?: boolean;
  getHref?: (session: MySessionWithRole) => Route<string>;
};

type SessionListProps = PublicSessionListProps | MySessionListProps;

export const SessionList = (props: SessionListProps) => {
  const pathname = usePathname();
  if (props.sessions.length === 0) {
    return null;
  }

  if (props.variant === 'public') {
    return (
      <div className={styles.publicCardsGrid}>
        {props.sessions.map((session) => {
          const href = props.getHref?.(session);
          const cardPathname =
            href?.split(/[?#]/, 1)[0] ??
            `/recruitments/${session.gameSessionId}`;

          return (
            <SessionCard
              key={session.gameSessionId}
              session={session}
              variant="public"
              href={href}
              isSelected={pathname === cardPathname}
            />
          );
        })}
      </div>
    );
  }

  return (
    <div className={styles.mySessionListContainer}>
      {props.sessions.map((session) => {
        const href = props.getHref?.(session);
        const cardPathname =
          href?.split(/[?#]/, 1)[0] ?? `/sessions/${session.gameSessionId}`;

        return (
          <SessionCard
            key={session.gameSessionId}
            session={session}
            variant="my"
            showMeta={props.showMeta ?? false}
            href={href}
            isSelected={pathname === cardPathname}
          />
        );
      })}
    </div>
  );
};
