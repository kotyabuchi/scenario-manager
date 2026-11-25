'use client';

import { MagnifyingGlass } from '@phosphor-icons/react/ssr';

import * as styles from './styles';

import { Input } from '@/components/elements/input';

type ScenarioKeywordSearchProps = {
  /** 入力中のキーワード（未確定） */
  value: string;
  onChange: (value: string) => void;
  /** Enter（モバイルは検索キー）で確定する */
  onSubmit: () => void;
};

/** 一覧パネルのフリーワード検索欄。Enter で確定する */
export const ScenarioKeywordSearch = ({
  value,
  onChange,
  onSubmit,
}: ScenarioKeywordSearchProps) => (
  <search aria-label="シナリオ検索">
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
        size="lg"
        placeholder="シナリオ名で検索"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label="フリーワード検索"
        prefix={<MagnifyingGlass size={18} aria-hidden="true" />}
        suffix={
          <span className={styles.searchHint}>
            <kbd className={styles.searchKey}>Enter</kbd>で検索
          </span>
        }
      />
    </form>
  </search>
);
