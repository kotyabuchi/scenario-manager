'use client';

import { ToggleGroup as ArkToggleGroup } from '@ark-ui/react/toggle-group';

import * as styles from './styles';

export type ToggleItem = {
  /**
   * 値（識別子）
   */
  value: string;

  /**
   * 表示アイテム
   */
  item: React.ReactNode;

  /**
   * ラベル（アクセシビリティ用）
   */
  label?: string;
};

type ToggleGroupBaseProps = {
  'aria-label'?: string;
  disabled?: boolean;
  items: ToggleItem[];
  className?: string;
  variant?: 'default' | 'wrapped';
};

export type ToggleGroupProps = ToggleGroupBaseProps & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (details: { value: string }) => void;
  multiple?: false;
};

export type MultipleToggleGroupProps = ToggleGroupBaseProps & {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (details: { value: string[] }) => void;
  multiple: true;
};

/**
 * トグルグループコンポーネント
 *
 * 複数のオプションから選択する。
 *
 * @example
 * <ToggleGroup
 *   defaultValue={['menu']}
 *   items={[
 *     { value: 'menu', icon: <Menu size={20} />, label: 'メニュー表示' },
 *     { value: 'list', icon: <List size={20} />, label: 'リスト表示' },
 *   ]}
 * />
 */
export const ToggleGroup = ({
  value,
  defaultValue,
  onValueChange,
  multiple,
  disabled = false,
  items,
  className,
  variant = 'default',
  'aria-label': ariaLabel,
}: ToggleGroupProps | MultipleToggleGroupProps) => {
  const isWrapped = variant === 'wrapped';
  return (
    <ArkToggleGroup.Root
      aria-label={ariaLabel}
      value={value ? (multiple ? value : [value]) : undefined}
      defaultValue={
        defaultValue ? (multiple ? defaultValue : [defaultValue]) : undefined
      }
      onValueChange={(details) => {
        if (onValueChange) {
          if (multiple) {
            onValueChange({ value: details.value });
          } else {
            onValueChange({ value: details.value[0] as string });
          }
        }
      }}
      multiple={multiple}
      disabled={disabled}
      // biome-ignore lint/plugin: 項目数 × 40px に左右の余白 8px を足してグループの最小幅を決める。
      style={
        isWrapped
          ? undefined
          : ({
              '--toggle-group-item-count': items.length,
            } as React.CSSProperties)
      }
      className={`${
        isWrapped ? styles.wrappedToggleGroupRoot : styles.toggleGroupRoot
      } ${className ?? ''}`}
    >
      {items.map((item) => (
        <ArkToggleGroup.Item
          key={item.value}
          value={item.value}
          aria-label={item.label ?? item.value}
          className={styles.toggleGroupItem({ variant })}
        >
          {item.item}
        </ArkToggleGroup.Item>
      ))}
    </ArkToggleGroup.Root>
  );
};
