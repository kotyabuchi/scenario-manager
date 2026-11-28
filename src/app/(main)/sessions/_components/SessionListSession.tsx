'use client';

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useSetAtom } from 'jotai';
import { isNil } from 'ramda';

import { listReturnPositionAtom } from '@/components/blocks/TwoPaneLayout/useListReturnPosition';

type Snapshot = { value: unknown; version: number };
type SessionListSession = {
  version: number;
  read: (viewer: string, key: string) => Snapshot | undefined;
  write: (viewer: string, key: string, value: unknown) => void;
  markDirty: () => void;
};
const Context = createContext<SessionListSession | null>(null);
let revision = 0;
const listeners = new Set<(value: number) => void>();

export const markSessionListsDirty = () => {
  revision++;
  for (const listener of listeners) listener(revision);
};

/** 一覧スナップショットはレイアウトの生存期間だけ保持する。 */
export const SessionListSessionProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const cache = useRef(new Map<string, Snapshot>());
  const viewerRef = useRef<string | null>(null);
  const setListReturnPosition = useSetAtom(listReturnPositionAtom);
  const [version, setVersion] = useState(revision);
  useEffect(() => {
    listeners.add(setVersion);
    return () => {
      listeners.delete(setVersion);
    };
  }, []);
  const value = useMemo<SessionListSession>(() => {
    const ensureViewer = (viewer: string) => {
      if (viewerRef.current !== viewer) {
        cache.current.clear();
        if (!isNil(viewerRef.current)) setListReturnPosition(null);
        viewerRef.current = viewer;
      }
    };
    return {
      version,
      read: (viewer, key) => {
        ensureViewer(viewer);
        return cache.current.get(key);
      },
      write: (viewer, key, snapshot) => {
        ensureViewer(viewer);
        cache.current.set(key, { value: snapshot, version });
      },
      markDirty: markSessionListsDirty,
    };
  }, [setListReturnPosition, version]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
};

export const useSessionListSession = () => useContext(Context);
