'use client';

import { useId } from 'react';

import * as styles from './styles';

import { FilterPanel } from '@/components/blocks/FilterPanel';
import { ScrollArea } from '@/components/elements/scroll-area';
import { underlineLabel } from '@/styles/interaction';

import type {
  FilterStateBase,
  SystemItem,
  TagItem,
} from '@/components/blocks/FilterPanel';
import type { ScenarioCategoryCounts } from '../../interface';

export type ScenarioFiltersProps = {
  systems: SystemItem[];
  tags: TagItem[];
  /** 即時適用のフィルター状態（useFilterState） */
  filterState: FilterStateBase;
  /** 条件（キーワードを含む）を指定中か。指定中だけクリアを出す */
  canClear: boolean;
  /** 条件とキーワードをすべて解除する */
  onClear: () => void;
  /**
   * 変わるとスライダーなどの表示を確定済みの条件から作り直す。
   * クリア直後、反映待ちだった操作の表示が残らないようにする（呼び出し側がクリアのたびに増やす）
   */
  resetKey?: number;
  /** 分類ごとの件数。指定時だけ分類セクションを表示する */
  categoryCounts?: ScenarioCategoryCounts | undefined;
  /** 個人の分類を利用できないときにログインを促す */
  onRequireLogin?: (() => void) | undefined;
};

/**
 * ScenarioFilters - PC の一覧の左に常設する「絞り込み」パネル
 *
 * 見出し「絞り込み」＋クリア、その下に FilterPanel（panel バリアント:
 * 「条件」カードのレンジスライダー、システム・タグのチェックボックス）を縦に並べる。
 * 常に見えているパネルなので確定ボタンは置かず、操作した時点で一覧へ反映する（即時適用）。
 */
export const ScenarioFilters = ({
  systems,
  tags,
  filterState,
  canClear,
  onClear,
  resetKey = 0,
  categoryCounts,
  onRequireLogin,
}: ScenarioFiltersProps) => {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className={styles.panel}>
      <ScrollArea className={styles.scrollArea} viewportClassName={styles.body}>
        {/* ScrollArea は中身を監視用の要素で包むため、縦並びの間隔はこの要素で取る */}
        <div className={styles.stack}>
          <div className={styles.header}>
            <h2 id={titleId} className={styles.title}>
              絞り込み
            </h2>
            {canClear && (
              <button
                type="button"
                onClick={onClear}
                className={styles.clearButtonClassName}
              >
                <span className={underlineLabel}>フィルターをクリア</span>
              </button>
            )}
          </div>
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
        </div>
      </ScrollArea>
    </section>
  );
};
