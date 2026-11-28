'use client';

import { FadersHorizontal } from '@phosphor-icons/react/ssr';

import * as styles from './styles';

import { FilterPanel } from '@/components/blocks/FilterPanel';
import { Button } from '@/components/elements/button/button';
import { Modal } from '@/components/elements/modal';
import { underlineLabel } from '@/styles/interaction';

import type { ReactNode } from 'react';
import type { ScenarioFiltersProps } from './ScenarioFilters';

type ScenarioFilterSheetProps = ScenarioFiltersProps & {
  /** 現在の検索結果の件数（閉じるボタンの表記に使う） */
  totalCount: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  queryLengthAlert: ReactNode;
};

/**
 * ScenarioFilterSheet - 常設パネルを置けない幅で使う「絞り込み」ボタン＋シート
 *
 * 中身は常設パネルと同じ FilterPanel（panel バリアント・即時適用）。
 * 操作するたびに背後の一覧へ反映されるので、閉じるボタンは結果を見に戻るだけ。
 */
export const ScenarioFilterSheet = ({
  systems,
  tags,
  filterState,
  canClear,
  onClear,
  resetKey = 0,
  totalCount,
  categoryCounts,
  onRequireLogin,
  open,
  onOpenChange,
  queryLengthAlert,
}: ScenarioFilterSheetProps) => {
  const { activeFilterCount } = filterState;

  return (
    <>
      <button
        type="button"
        onClick={() => onOpenChange(true)}
        className={styles.sheetTriggerClassName}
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
        onOpenChange={(details) => onOpenChange(details.open)}
        title="絞り込み"
        mobileSheet
        footer={
          <>
            {canClear && (
              <Button
                type="button"
                variant="ghost"
                status="secondary"
                size="sm"
                onClick={onClear}
              >
                フィルターをクリア
              </Button>
            )}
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
        {queryLengthAlert}
        <FilterPanel
          key={resetKey}
          variant="panel"
          systems={systems}
          tags={tags}
          filterState={filterState}
          showClear={false}
          categoryCounts={categoryCounts}
          onRequireLogin={onRequireLogin}
        />
      </Modal>
    </>
  );
};
