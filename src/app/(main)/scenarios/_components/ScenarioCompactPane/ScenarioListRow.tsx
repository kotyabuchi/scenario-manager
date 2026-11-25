import { forwardRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { isNil } from 'ramda';

import * as styles from './styles';

import { formatPlayerCount, formatPlaytime } from '@/lib/formatters';
import { systemColorStyle } from '@/lib/systemColor';

import type { Route } from 'next';
import type { ScenarioWithRelations } from '../../interface';

type ScenarioListRowProps = {
  scenario: ScenarioWithRelations;
  isSelected: boolean;
  returnTo?: string;
  onOpen?: (scenarioId: string) => void;
};

/** 詳細URLを作る。一覧の検索条件と戻り先を引き継ぐ（ScenarioCard と同じ規則） */
const buildDetailHref = (scenarioId: string, returnTo?: string) => {
  const params = new URLSearchParams(returnTo?.split('?')[1] ?? '');
  if (returnTo) params.set('returnTo', returnTo);
  const query = params.toString();
  return `/scenarios/${scenarioId}${query ? `?${query}` : ''}`;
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
>(({ scenario, isSelected, returnTo, onOpen }, ref) => {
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
      href={buildDetailHref(scenario.scenarioId, returnTo) as Route}
      prefetch={false}
      data-scenario-id={scenario.scenarioId}
      {...(isSelected ? { 'aria-current': 'page' as const } : {})}
      className={styles.rowClassName(isSelected)}
      {...(onOpen ? { onClick: () => onOpen(scenario.scenarioId) } : {})}
    >
      <span
        className={styles.rowThumbWithTint}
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
