import * as styles from '../styles';

import type { PropsWithChildren, ReactNode } from 'react';

type SessionDetailFrameProps = PropsWithChildren<{
  backBar: ReactNode;
  footer?: ReactNode;
}>;

/** セッション詳細と読み込み時の外枠をそろえる。 */
export const SessionDetailFrame = ({
  backBar,
  footer,
  children,
}: SessionDetailFrameProps) => (
  <div className={styles.pageContainer}>
    <div className={styles.detailContent}>
      <article className={styles.detailFrame}>
        {backBar}
        <div className={styles.detailBody}>{children}</div>
        {footer}
      </article>
    </div>
  </div>
);
