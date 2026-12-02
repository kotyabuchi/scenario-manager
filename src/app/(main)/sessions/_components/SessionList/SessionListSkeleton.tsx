import { SessionCardSkeleton } from '../SessionCard';
import * as styles from './styles';

const DEFAULT_CARD_COUNT = 4;

type SessionListSkeletonProps = {
  label: string;
  count?: number;
};

/** 一覧のグリッドを保ち、読み込み状態を一覧単位で伝える。 */
export const SessionListSkeleton = ({
  label,
  count = DEFAULT_CARD_COUNT,
}: SessionListSkeletonProps) => (
  // biome-ignore lint/a11y/useSemanticElements: 一覧のグリッドを含む読み込み状態を伝える
  <div
    className={styles.list_container}
    role="status"
    aria-busy="true"
    aria-label={label}
  >
    <div className={styles.list_grid}>
      {Array.from({ length: count }, (_, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: 識別子を持たない固定件数のプレースホルダー
        <SessionCardSkeleton key={index} />
      ))}
    </div>
  </div>
);
