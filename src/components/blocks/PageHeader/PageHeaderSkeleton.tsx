import * as styles from './styles';

import { Skeleton, type SkeletonProps } from '@/components/elements/skeleton';

import type { ReactNode } from 'react';

type PageHeaderSkeletonProps = {
  titleWidth?: SkeletonProps['width'];
  withBackLabel?: boolean;
  withDescription?: boolean;
  actions?: ReactNode;
};

/** 読み込み中にページ見出しと操作の位置を保つ。 */
export const PageHeaderSkeleton = ({
  titleWidth = 160,
  withBackLabel = false,
  withDescription = false,
  actions,
}: PageHeaderSkeletonProps) => {
  const variant = withBackLabel || withDescription ? 'stacked' : 'compact';

  return (
    <header className={styles.header({ variant })}>
      <div className={styles.header_left({ variant })}>
        <Skeleton
          variant="rectangle"
          width={withBackLabel ? 128 : 24}
          height={withBackLabel ? 32 : 24}
          withA11y={false}
        />
        <Skeleton
          className={styles.skeletonLine}
          width={titleWidth}
          height={variant === 'stacked' ? 32 : 24}
          withA11y={false}
        />
        {withDescription ? (
          <Skeleton
            className={styles.skeletonLine}
            width={280}
            height={20}
            withA11y={false}
          />
        ) : null}
      </div>
      {actions}
    </header>
  );
};
