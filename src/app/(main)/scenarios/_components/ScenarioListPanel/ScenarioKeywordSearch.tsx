'use client';

import { useId } from 'react';
import { MagnifyingGlass } from '@phosphor-icons/react/ssr';
import { isNotNil } from 'ramda';

import { formatUnmatchedTarget } from '../../searchQuery';
import * as styles from './styles';

import { Input } from '@/components/elements/input';

type ScenarioKeywordSearchProps = {
  /** 入力中のキーワード（未確定） */
  value: string;
  onChange: (value: string) => void;
  /** Enter（モバイルは検索キー）で確定する */
  onSubmit: () => void;
  /** 名前から解決できなかったタグ・システム指定 */
  unmatched?: string[];
  /** 2ペインの狭い検索欄では小さい入力を使う */
  size?: 'sm' | 'lg';
  /** Enterキーの補助表示 */
  showSubmitHint?: boolean;
};

const formatUnmatchedMessage = (unmatched: string): string | null => {
  const target = formatUnmatchedTarget(unmatched);
  return isNotNil(target) ? `${target}は見つかりません` : null;
};

/** 一覧パネルのフリーワード検索欄。Enter で確定する */
export const ScenarioKeywordSearch = ({
  value,
  onChange,
  onSubmit,
  unmatched = [],
  size = 'lg',
  showSubmitHint = true,
}: ScenarioKeywordSearchProps) => {
  const hintId = useId();
  const unmatchedMessages = unmatched
    .map(formatUnmatchedMessage)
    .filter(isNotNil);

  return (
    <search aria-label="シナリオ検索" className={styles.searchArea}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <Input
          type="search"
          enterKeyHint="search"
          appearance="onPanel"
          size={size}
          placeholder="シナリオ名・作者・タグで検索"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-label="フリーワード検索"
          aria-describedby={hintId}
          prefix={
            <MagnifyingGlass
              size={size === 'sm' ? 16 : 18}
              aria-hidden="true"
            />
          }
          suffix={
            showSubmitHint ? (
              <span className={styles.searchHint}>
                <kbd className={styles.searchKey}>Enter</kbd>で検索
              </span>
            ) : null
          }
        />
      </form>
      <p id={hintId} className={styles.searchSyntaxHint}>
        例: author:作者名 tags:タグ1,タグ2 is:fav
      </p>
      {unmatchedMessages.length > 0 && (
        <output className={styles.searchStatus}>
          {unmatchedMessages.map((message) => (
            <p key={message}>{message}</p>
          ))}
        </output>
      )}
    </search>
  );
};
