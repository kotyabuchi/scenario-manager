'use client';

import { useRef } from 'react';

import { DetailScrollContext } from '../SessionWorkspace/SessionWorkspaceContext';
import { detailPaneVisible } from './styles';

import {
  twoPaneStyles,
  useTwoPaneState,
} from '@/components/blocks/TwoPaneLayout';

import type { PropsWithChildren } from 'react';

/** 詳細ペイン自体をスクロール領域にし、その参照を目次へ渡す。 */
export const SessionBrowseDetailPane = ({ children }: PropsWithChildren) => {
  const detailRef = useRef<HTMLElement>(null);
  const { isDetailOpen, openedInApp } = useTwoPaneState();

  return (
    <section
      ref={detailRef}
      aria-label="セッション詳細"
      hidden={!isDetailOpen}
      className={`${twoPaneStyles.detailPane} ${isDetailOpen ? detailPaneVisible : ''} ${
        isDetailOpen && openedInApp ? twoPaneStyles.detailPaneSlideIn : ''
      }`}
    >
      <DetailScrollContext.Provider
        value={isDetailOpen ? detailRef : undefined}
      >
        {children}
      </DetailScrollContext.Provider>
    </section>
  );
};
