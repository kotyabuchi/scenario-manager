import { forwardRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { isNil } from 'ramda';

import { buildScenarioDetailHref } from '../../routePaths';
import * as styles from './styles';

import { formatPlayerCount, formatPlaytime } from '@/lib/formatters';
import { systemColorStyle } from '@/lib/systemColor';

import type { ScenarioWithRelations } from '../../interface';

type ScenarioListRowProps = {
  scenario: ScenarioWithRelations;
  isSelected: boolean;
  listHref: string;
};

/**
 * ScenarioListRow - 詳細表示中の左ペインに並べるコンパクトな行
 *
 * 選択中の行は aria-current="page" ＋斜線で示し、タイトルを太字にする。
 * それ以外はホバーで地が明るくなり、タイトルに下線が出る。
 */
export const ScenarioListRow = forwardRef<
  HTMLAnchorElement,
  ScenarioListRowProps
>(({ scenario, isSelected, listHref }, ref) => {
  const sub = [
    scenario.system.name,
    formatPlayerCount(scenario.minPlayer, scenario.maxPlayer),
    formatPlaytime(scenario.minPlaytime, scenario.maxPlaytime),
  ]
    .filter((value) => value !== '-')
    .join(' ・ ');

  return (
    <Link
      ref={ref}
      href={buildScenarioDetailHref(scenario.scenarioId, listHref)}
      prefetch={false}
      data-scenario-id={scenario.scenarioId}
      {...(isSelected ? { 'aria-current': 'page' as const } : {})}
      className={styles.rowClassName(isSelected)}
    >
      <span
        className={styles.rowThumbWithTint}
        // biome-ignore lint/plugin: DB 由来のシステム色を CSS 変数で注入する
        style={systemColorStyle(scenario.system.color)}
        aria-hidden="true"
      >
        {!isNil(scenario.scenarioImageUrl) && (
          <Image
            src={scenario.scenarioImageUrl}
            alt=""
            fill
            sizes="48px"
            className={styles.rowThumbImage}
          />
        )}
      </span>
      <span className={styles.rowText}>
        <span className={styles.rowTitleClassName(isSelected)}>
          {scenario.name}
        </span>
        <span className={styles.rowSub}>{sub}</span>
      </span>
    </Link>
  );
});

ScenarioListRow.displayName = 'ScenarioListRow';
