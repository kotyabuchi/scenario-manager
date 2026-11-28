'use client';

import {
  twoPaneStyles,
  useTwoPaneState,
} from '@/components/blocks/TwoPaneLayout';
import { ScrollArea } from '@/components/elements/scroll-area';

import type { PropsWithChildren } from 'react';

/** 詳細を独立したスクロール領域に入れる。 */
export const ScenarioBrowseDetailPane = ({ children }: PropsWithChildren) => {
  const { isDetailOpen, openedInApp } = useTwoPaneState();

  return (
    <section
      aria-label="シナリオ詳細"
      hidden={!isDetailOpen}
      className={`${twoPaneStyles.detailPane} ${isDetailOpen ? twoPaneStyles.detailPaneVisible : ''} ${
        isDetailOpen && openedInApp ? twoPaneStyles.detailPaneSlideIn : ''
      }`}
    >
      <ScrollArea
        className={twoPaneStyles.detailScrollArea}
        viewportClassName={twoPaneStyles.detailScrollViewport}
      >
        {children}
      </ScrollArea>
    </section>
  );
};
