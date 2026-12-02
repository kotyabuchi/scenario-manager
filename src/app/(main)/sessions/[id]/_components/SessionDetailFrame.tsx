import * as styles from '../styles';

import { BrowsePanel } from '@/components/blocks/BrowsePanel';

import type { PropsWithChildren, ReactNode } from 'react';

type SessionDetailFrameProps = PropsWithChildren<{
  aside: ReactNode;
  backBar: ReactNode;
  mobileToc: ReactNode;
  footer?: ReactNode;
}>;

/** セッション詳細と読み込み時の外枠をそろえる。 */
export const SessionDetailFrame = ({
  aside,
  backBar,
  mobileToc,
  footer,
  children,
}: SessionDetailFrameProps) => (
  <BrowsePanel
    layout="detail"
    detailLayout="withToc"
    fixedHeader={backBar}
    overlay={footer}
  >
    {mobileToc}
    <article className={styles.detailArticle}>{children}</article>
    <aside
      aria-label="セッションの案内"
      data-browse-panel-detail-aside
      className={styles.detailAside}
    >
      {aside}
    </aside>
  </BrowsePanel>
);
