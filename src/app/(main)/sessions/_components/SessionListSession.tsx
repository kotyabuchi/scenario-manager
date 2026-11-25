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

type Snapshot = { value: unknown; version: number };
type ListPosition = {
  listUrl: string;
  targetPath: string;
  scrollTop: number;
};
type SessionListSession = {
  version: number;
  read: (viewer: string, key: string) => Snapshot | undefined;
  write: (viewer: string, key: string, value: unknown) => void;
  markDirty: () => void;
  savePosition: (position: ListPosition) => void;
  takePosition: (listUrl: string) => ListPosition | undefined;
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
  const position = useRef<ListPosition | undefined>(undefined);
  const viewerRef = useRef<string | null>(null);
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
        if (viewerRef.current !== null) position.current = undefined;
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
      savePosition: (value) => {
        position.current = value;
      },
      takePosition: (listUrl) => {
        const saved = position.current;
        position.current = undefined;
        return saved?.listUrl === listUrl ? saved : undefined;
      },
    };
  }, [version]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
};

export const useSessionListSession = () => useContext(Context);
