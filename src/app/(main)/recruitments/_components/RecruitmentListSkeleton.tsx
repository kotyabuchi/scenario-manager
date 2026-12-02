import {
  browse_cards,
  browse_resultHeader,
  browse_results,
} from './RecruitmentBrowse/styles';
import { RecruitmentCardSkeleton } from './RecruitmentCard';
import { RecruitmentCompactRowSkeleton } from './RecruitmentCompactList/RecruitmentCompactRowSkeleton';
import { compactList_rows } from './RecruitmentCompactList/styles';

import { Skeleton } from '@/components/elements/skeleton';

const CARD_COUNT = 4;
const ROW_COUNT = 6;

export const RecruitmentListSkeleton = ({
  compact = false,
}: {
  compact?: boolean;
}) => (
  // biome-ignore lint/a11y/useSemanticElements: カード・行の並びを含む読み込み状態を伝える
  <div
    className={compact ? undefined : browse_results}
    role="status"
    aria-busy="true"
    aria-label="募集を読み込み中"
  >
    {compact ? (
      <ul className={compactList_rows} aria-hidden="true">
        {Array.from({ length: ROW_COUNT }, (_, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: 固定件数のプレースホルダー
          <RecruitmentCompactRowSkeleton key={index} />
        ))}
      </ul>
    ) : (
      <>
        <div className={browse_resultHeader} aria-hidden="true">
          <Skeleton width={40} height={20} withA11y={false} />
          <Skeleton
            variant="rectangle"
            width={208}
            height={48}
            withA11y={false}
          />
        </div>
        <div className={browse_cards}>
          {Array.from({ length: CARD_COUNT }, (_, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: 固定件数のプレースホルダー
            <RecruitmentCardSkeleton key={index} />
          ))}
        </div>
      </>
    )}
  </div>
);
