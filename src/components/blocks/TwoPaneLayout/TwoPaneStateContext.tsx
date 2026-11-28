'use client';

import { createContext, useContext, useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import { isNil } from 'ramda';

import { useTwoPaneWidth } from './useTwoPaneWidth';

import type { PropsWithChildren, RefObject } from 'react';

// styles.ts の two-pane-shell コンテナクエリと同じ境界幅を使う。
const TWO_PANE_MIN_WIDTH = 1072;

type TwoPaneState = {
  isDetailOpen: boolean;
  isListVisible: boolean;
  openedInApp: boolean;
};

type TwoPaneStateProviderProps = PropsWithChildren<{
  isDetailRoute: boolean;
  shellRef: RefObject<HTMLElement | null>;
}>;

export const TwoPaneStateContext = createContext<TwoPaneState | null>(null);

/** ルートとシェルの幅から、2ペインの表示状態を共有する。 */
export const TwoPaneStateProvider = ({
  isDetailRoute,
  shellRef,
  children,
}: TwoPaneStateProviderProps) => {
  const pathname = usePathname();
  const isWide = useTwoPaneWidth(shellRef, TWO_PANE_MIN_WIDTH);
  const [navigation, setNavigation] = useState({
    pathname,
    openedInApp: false,
  });
  if (navigation.pathname !== pathname) {
    setNavigation({ pathname, openedInApp: true });
  }

  const isListVisible = !isDetailRoute || isWide === true;
  const { openedInApp } = navigation;
  const state = useMemo(
    () => ({ isDetailOpen: isDetailRoute, isListVisible, openedInApp }),
    [isDetailRoute, isListVisible, openedInApp],
  );

  return (
    <TwoPaneStateContext.Provider value={state}>
      {children}
    </TwoPaneStateContext.Provider>
  );
};

/** 外枠が共有する2ペインの状態を読む。 */
export const useTwoPaneState = () => {
  const state = useContext(TwoPaneStateContext);
  if (isNil(state)) {
    throw new Error(
      'useTwoPaneState must be used within a TwoPaneStateProvider',
    );
  }
  return state;
};
