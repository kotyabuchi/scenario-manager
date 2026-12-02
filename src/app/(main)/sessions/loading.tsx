import * as styles from './styles';

import { Skeleton } from '@/components/elements/skeleton';

export default function Loading() {
  return (
    // biome-ignore lint/a11y/useSemanticElements: ページの読み込み状態をまとめて伝える
    <div
      className={styles.loadingStack}
      role="status"
      aria-busy="true"
      aria-label="読み込み中"
    >
      <Skeleton width={192} height={28} withA11y={false} />
      <Skeleton variant="rectangle" height={120} withA11y={false} />
      <Skeleton variant="rectangle" height={160} withA11y={false} />
    </div>
  );
}
