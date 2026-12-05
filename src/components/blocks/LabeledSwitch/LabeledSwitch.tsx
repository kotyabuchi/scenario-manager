'use client';

import { useId } from 'react';
import { isNil } from 'ramda';

import * as styles from './styles';

import { Switch } from '@/components/elements/switch';

import type { SwitchProps } from '@/components/elements/switch';

type LabeledSwitchProps = {
  label: string;
  description?: string;
  checked: boolean;
  onCheckedChange: NonNullable<SwitchProps['onCheckedChange']>;
  disabled?: boolean;
  appearance?: 'default' | 'setting';
};

/** 名前と補足を表示するオン・オフのスイッチ。 */
export const LabeledSwitch = ({
  label,
  description,
  checked,
  onCheckedChange,
  disabled = false,
  appearance = 'default',
}: LabeledSwitchProps) => {
  const labelId = useId();
  const descriptionId = isNil(description)
    ? undefined
    : `${labelId}-description`;

  return (
    <div className={styles.labeledSwitch_row}>
      <div className={styles.labeledSwitch_text}>
        <span
          id={labelId}
          className={styles.labeledSwitch_label({ appearance })}
        >
          {label}
        </span>
        {descriptionId ? (
          <p
            id={descriptionId}
            className={styles.labeledSwitch_description({ appearance })}
          >
            {description}
          </p>
        ) : null}
      </div>
      <Switch
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        ariaLabelledBy={labelId}
        role="switch"
        {...(descriptionId ? { ariaDescribedBy: descriptionId } : {})}
      />
    </div>
  );
};

export type { LabeledSwitchProps };
