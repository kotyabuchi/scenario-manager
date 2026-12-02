import { cards } from './FeedbackBrowse/styles';
import { FeedbackCardSkeleton } from './FeedbackCard/FeedbackCardSkeleton';
import { FeedbackCompactRowSkeleton } from './FeedbackCompactList/FeedbackCompactRowSkeleton';
import { rows } from './FeedbackCompactList/styles';

const CARD_COUNT = 4;
const ROW_COUNT = 6;

export const FeedbackListSkeleton = ({
  compact = false,
}: {
  compact?: boolean;
}) => (
  // biome-ignore lint/a11y/useSemanticElements: カード・行の並びを含む読み込み状態を伝える
  <div role="status" aria-busy="true" aria-label="フィードバックを読み込み中">
    {compact ? (
      <ul className={rows} aria-hidden="true">
        {Array.from({ length: ROW_COUNT }, (_, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: 固定件数のプレースホルダー
          <FeedbackCompactRowSkeleton key={index} />
        ))}
      </ul>
    ) : (
      <div className={cards}>
        {Array.from({ length: CARD_COUNT }, (_, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: 固定件数のプレースホルダー
          <FeedbackCardSkeleton key={index} />
        ))}
      </div>
    )}
  </div>
);
