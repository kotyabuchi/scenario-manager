'use client';

import { useSyncExternalStore } from 'react';
import { Palette } from '@phosphor-icons/react/ssr';

import * as styles from './styles';
import { getServerTone, getTone, setTone, subscribeTone } from './toneStore';

import { ToggleGroup } from '@/components/elements/toggle-group';
import { TONES, type ToneName } from '@/styles/tokens/tone';

const items = (Object.keys(TONES) as ToneName[]).map((name) => ({
  value: name,
  item: TONES[name].label,
  label: `${TONES[name].label}の配色`,
}));

/**
 * ToneToggle - 画面全体の配色（緑 / 青）を切り替える
 *
 * 選んだ配色はブラウザに保存し、次に開いたときも同じ配色で表示する。
 */
export const ToneToggle = () => {
  const tone = useSyncExternalStore(subscribeTone, getTone, getServerTone);

  return (
    <fieldset className={styles.root}>
      <legend className={styles.legend}>配色</legend>
      <Palette size={18} aria-hidden="true" className={styles.icon} />
      <ToggleGroup
        value={tone}
        items={items}
        onValueChange={({ value }) => {
          // 選択中の項目をもう一度押すと値が空になるので、そのときは何もしない
          if (value === undefined || !Object.hasOwn(TONES, value)) return;
          setTone(value as ToneName);
        }}
      />
    </fieldset>
  );
};
