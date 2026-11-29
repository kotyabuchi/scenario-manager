'use client';

import { FadersHorizontal } from '@phosphor-icons/react/ssr';

import { RecruitmentFilters } from '../RecruitmentFilters';
import * as styles from './styles';

import { Button } from '@/components/elements/button/button';
import { Modal } from '@/components/elements/modal';
import { underlineLabel } from '@/styles/interaction';

import type { ReactNode } from 'react';
import type { RecruitmentFiltersProps } from '../RecruitmentFilters';

type RecruitmentFilterSheetProps = Omit<RecruitmentFiltersProps, 'variant'> & {
  activeFilterCount: number;
  totalCount: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  queryLengthAlert: ReactNode;
};

/** 狭い一覧ペインで即時適用の絞り込みを使い、結果件数を見て一覧に戻る。 */
export const RecruitmentFilterSheet = ({
  activeFilterCount,
  totalCount,
  open,
  onOpenChange,
  queryLengthAlert,
  ...filters
}: RecruitmentFilterSheetProps) => (
  <>
    <button
      type="button"
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={() => onOpenChange(true)}
      className={styles.sheetTrigger}
    >
      <FadersHorizontal size={14} aria-hidden="true" />
      <span className={underlineLabel}>絞り込み</span>
      {activeFilterCount > 0 && (
        <span className={styles.sheetTriggerBadge}>
          {activeFilterCount}
          <span className={styles.srOnly}>件適用中</span>
        </span>
      )}
    </button>
    <Modal
      open={open}
      onOpenChange={({ open }) => onOpenChange(open)}
      title="絞り込み"
      mobileSheet
      footer={
        <Button
          type="button"
          status="primary"
          size="sm"
          onClick={() => onOpenChange(false)}
        >
          {totalCount}件を表示
        </Button>
      }
    >
      {queryLengthAlert}
      <RecruitmentFilters {...filters} variant="sheet" />
    </Modal>
  </>
);
