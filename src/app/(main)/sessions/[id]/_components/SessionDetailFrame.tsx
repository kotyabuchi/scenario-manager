import * as styles from '../styles';

import type { AriaAttributes, PropsWithChildren, ReactNode } from 'react';

type SessionDetailFrameProps = PropsWithChildren<{
  backBar: ReactNode;
  footer?: ReactNode;
  'aria-hidden'?: AriaAttributes['aria-hidden'];
}>;

/** セッション詳細と読み込み時の外枠をそろえる。 */
export const SessionDetailFrame = ({
  backBar,
  footer,
  children,
  'aria-hidden': hidden,
}: SessionDetailFrameProps) => (
  <div className={styles.pageContainer} aria-hidden={hidden}>
    <div className={styles.detailContent}>
      <article className={styles.detailFrame}>
        {backBar}
        <div className={styles.detailBody}>{children}</div>
        {footer}
      </article>
    </div>
  </div>
);
