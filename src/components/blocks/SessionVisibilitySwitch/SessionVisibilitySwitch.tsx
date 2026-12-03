'use client';

import { useId } from 'react';

import * as styles from './styles';

import { Switch } from '@/components/elements/switch';
import { SessionVisibilities } from '@/db/enum';

import type { Enums } from '@/db/types';

export const FOLLOWERS_ONLY_LABEL = 'フォロワー限定公開';

type SessionVisibilitySwitchProps = {
  value: Enums<'session_visibility'> | undefined;
  onChange: (value: Enums<'session_visibility'>) => void;
  disabled?: boolean;
  description?: string;
  appearance?: 'default' | 'setting';
};

/** セッションの公開範囲を全体公開とフォロワー限定公開で切り替える。 */
export const SessionVisibilitySwitch = ({
  value,
  onChange,
  disabled = false,
  description = 'フォロワー限定に切り替えると非フォロワーには表示されません',
  appearance = 'default',
}: SessionVisibilitySwitchProps) => {
  const labelId = useId();
  const descriptionId = useId();

  return (
    <div className={styles.visibility_row}>
      <div className={styles.visibility_text}>
        <span id={labelId} className={styles.visibility_label({ appearance })}>
          {FOLLOWERS_ONLY_LABEL}
        </span>
        <p
          id={descriptionId}
          className={styles.visibility_description({ appearance })}
        >
          {description}
        </p>
      </div>
      <Switch
        checked={value === SessionVisibilities.FOLLOWERS_ONLY.value}
        onCheckedChange={({ checked }) =>
          onChange(
            checked
              ? SessionVisibilities.FOLLOWERS_ONLY.value
              : SessionVisibilities.PUBLIC.value,
          )
        }
        disabled={disabled}
        ariaLabelledBy={labelId}
        ariaDescribedBy={descriptionId}
      />
    </div>
  );
};
