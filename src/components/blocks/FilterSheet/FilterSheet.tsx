'use client';

import { FadersHorizontal } from '@phosphor-icons/react/ssr';

import * as styles from './styles';

import { Button } from '@/components/elements/button/button';
import { Modal } from '@/components/elements/modal';
import { underlineLabel } from '@/styles/interaction';

import type { ReactNode } from 'react';

type FilterSheetProps = {
  activeFilterCount: number;
  totalCount: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  triggerAppearance?: 'outlined' | 'simple';
  footerAction?: ReactNode;
  children: ReactNode;
};

/** 狭い一覧で絞り込みを開き、現在の結果件数を見て一覧へ戻る。 */
export const FilterSheet = ({
  activeFilterCount,
  totalCount,
  open,
  onOpenChange,
  triggerAppearance = 'outlined',
  footerAction,
  children,
}: FilterSheetProps) => (
  <>
    <button
      type="button"
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={() => onOpenChange(true)}
      className={styles.triggerClassName(triggerAppearance)}
    >
      <FadersHorizontal size={14} aria-hidden="true" />
      <span className={underlineLabel}>絞り込み</span>
      {activeFilterCount > 0 ? (
        <span className={styles.triggerBadge}>
          {activeFilterCount}
          <span className={styles.srOnly}>件適用中</span>
        </span>
      ) : null}
    </button>
    <Modal
      open={open}
      onOpenChange={({ open }) => onOpenChange(open)}
      title="絞り込み"
      mobileSheet
      footer={
        <>
          {footerAction}
          <Button
            type="button"
            status="primary"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            {totalCount}件を表示
          </Button>
        </>
      }
    >
      {children}
    </Modal>
  </>
);
