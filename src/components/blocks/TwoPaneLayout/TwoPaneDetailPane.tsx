import * as styles from './styles';
import { useTwoPaneState } from './TwoPaneStateContext';

import { ScrollArea } from '@/components/elements/scroll-area';

import type { PropsWithChildren } from 'react';

type TwoPaneDetailPaneProps = PropsWithChildren<{ label: string }>;

/** 詳細を共通のスクロール領域に載せ、画面内の遷移でスライドインする。 */
export const TwoPaneDetailPane = ({
  label,
  children,
}: TwoPaneDetailPaneProps) => {
  const { isDetailOpen, openedInApp } = useTwoPaneState();

  return (
    <section
      aria-label={label}
      hidden={!isDetailOpen}
      className={`${styles.detailPane} ${isDetailOpen ? styles.detailPaneVisible : ''} ${
        isDetailOpen && openedInApp ? styles.detailPaneSlideIn : ''
      }`}
    >
      <ScrollArea
        className={styles.detailScrollArea}
        viewportClassName={styles.detailScrollViewport}
      >
        {children}
      </ScrollArea>
    </section>
  );
};
