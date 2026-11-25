'use client';
import { createContext, useContext, useLayoutEffect } from 'react';

import type { ReactNode, RefObject } from 'react';

export const DetailPresenceContext = createContext<
  ((present: boolean) => void) | null
>(null);
export const DetailScrollContext = createContext<
  RefObject<HTMLElement | null> | undefined
>(undefined);
export const useSessionDetailScrollRef = () => useContext(DetailScrollContext);
export const SessionDetailPresence = ({
  children,
}: {
  children: ReactNode;
}) => {
  const setPresent = useContext(DetailPresenceContext);
  useLayoutEffect(() => {
    setPresent?.(true);
    return () => setPresent?.(false);
  }, [setPresent]);
  return children;
};
