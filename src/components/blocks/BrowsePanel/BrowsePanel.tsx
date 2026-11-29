import * as styles from './styles';

import { ScrollArea } from '@/components/elements/scroll-area';

import type { AriaAttributes, ReactNode, Ref } from 'react';

type BrowsePanelProps = {
  as?: 'section' | 'nav';
  layout?: 'filter' | 'list' | 'compact' | 'detail';
  'aria-labelledby'?: AriaAttributes['aria-labelledby'];
  'aria-busy'?: AriaAttributes['aria-busy'];
  children: ReactNode;
  fixedHeader?: ReactNode;
  overlay?: ReactNode;
  viewportRef?: Ref<HTMLDivElement>;
};

/** 一覧・絞り込み・詳細で使う面。縮めた一覧ではヘッダーだけを固定する。 */
export const BrowsePanel = ({
  as: Element = 'section',
  layout = 'filter',
  'aria-labelledby': labelledBy,
  'aria-busy': busy,
  children,
  fixedHeader,
  overlay,
  viewportRef,
}: BrowsePanelProps) => (
  <Element
    className={styles.surface({ layout })}
    aria-labelledby={labelledBy}
    aria-busy={busy}
    data-browse-panel={layout}
  >
    {fixedHeader ? (
      <div className={styles.fixedHeader}>{fixedHeader}</div>
    ) : null}
    {layout === 'detail' ? (
      children
    ) : (
      <ScrollArea
        className={styles.scrollArea({ layout })}
        viewportClassName={styles.viewport({ layout })}
        {...(viewportRef ? { viewportRef } : {})}
      >
        {children}
      </ScrollArea>
    )}
    {overlay}
  </Element>
);
