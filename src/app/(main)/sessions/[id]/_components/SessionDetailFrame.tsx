import * as styles from '../styles';

import { BrowsePanel } from '@/components/blocks/BrowsePanel';

import type { PropsWithChildren, ReactNode } from 'react';

type SessionDetailFrameProps = PropsWithChildren<{
  aside: ReactNode;
  backBar: ReactNode;
  mobileToc: ReactNode;
  intro: ReactNode;
}>;

/** セッション詳細と読み込み時の外枠をそろえる。 */
export const SessionDetailFrame = ({
  aside,
  backBar,
  mobileToc,
  intro,
  children,
}: SessionDetailFrameProps) => (
  <BrowsePanel layout="detail" fixedHeader={backBar}>
    <div className={styles.detailLayout}>
      {mobileToc}
      <article className={styles.detailArticle}>
        <div className={styles.detailSectionStack}>{intro}</div>
        <aside
          aria-label="セッションの案内"
          data-browse-panel-detail-aside
          className={styles.detailAside}
        >
          {aside}
        </aside>
        <div className={styles.detailSectionStack}>{children}</div>
      </article>
    </div>
  </BrowsePanel>
);
