import { CaretDown } from '@phosphor-icons/react/ssr';

import * as styles from './styles';

type SessionLoadMoreProps = {
  onClick: () => void;
  disabled?: boolean;
  isLoading?: boolean;
};

/** セクション末尾に置く、一覧の追加読み込み用テキストボタン。 */
export const SessionLoadMore = ({
  onClick,
  disabled = false,
  isLoading = false,
}: SessionLoadMoreProps) => (
  <div className={styles.loadMore_container}>
    <button
      type="button"
      className={styles.loadMore_button}
      onClick={onClick}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
    >
      {isLoading ? '読み込み中…' : 'もっと見る'}
      <CaretDown size={14} aria-hidden="true" />
    </button>
  </div>
);
