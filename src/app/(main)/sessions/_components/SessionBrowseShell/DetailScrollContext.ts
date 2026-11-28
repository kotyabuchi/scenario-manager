'use client';

import { createContext, useContext } from 'react';

import type { RefObject } from 'react';

export const DetailScrollContext = createContext<
  RefObject<HTMLElement | null> | undefined
>(undefined);

export const useSessionDetailScrollRef = () => useContext(DetailScrollContext);
