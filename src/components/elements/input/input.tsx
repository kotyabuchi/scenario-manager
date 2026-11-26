'use client';

import { forwardRef, useCallback, useEffect, useRef, useState } from 'react';
import { ark } from '@ark-ui/react/factory';
import {
  getInteractionModality,
  trackInteractionModality,
} from '@zag-js/focus-visible';
import { styled } from 'styled-system/jsx';

import { input, inputAddon, inputInner, inputWrapper } from './styles';

import type { ReactNode } from 'react';
import type { ComponentProps } from 'styled-system/types';

const StyledInput = styled(ark.input, input);
// prefix/suffix 使用時の内部 input。レシピを持たず、スタイル用 props だけ受け付ける
const InnerInput = styled(ark.input);

type StyledInputProps = ComponentProps<typeof StyledInput>;

type InputSize = 'sm' | 'md' | 'lg';
type InputAppearance = 'onCard' | 'onPanel';

type InputProps = Omit<StyledInputProps, 'prefix' | 'suffix' | 'size'> & {
  /** 入力欄の左側に配置する要素（アイコン、テキスト等） */
  prefix?: ReactNode;
  /** 入力欄の右側に配置する要素（単位、ボタン等） */
  suffix?: ReactNode;
  /** サイズバリアント */
  size?: InputSize;
  /**
   * 置き場所に合わせた見た目。
   * - `onCard`（既定）: 白い面（カード・ダイアログ）の上に置く。灰色の地
   * - `onPanel`: 暗めの背景（ページ背景・パネル）の上に置く。白い地で、フォーカス中は地を少し変える
   */
  appearance?: InputAppearance;
};

/**
 * テキスト入力コンポーネント
 *
 * UIデザインシステム準拠:
 * - ボーダーレス（影で階層表現）
 * - ホバー/フォーカス時の背景色変化
 * - フォーカスリングでアクセシビリティ確保
 *
 * React Hook Formの`register`と完全互換
 *
 * @example
 * <Input id="name" placeholder="名前を入力" {...register('name')} />
 *
 * @example
 * <Input prefix={<MagnifyingGlass />} placeholder="検索..." />
 *
 * @example
 * <Input suffix={<span>円</span>} type="number" placeholder="金額" />
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    { prefix, suffix, size, appearance, hasError, className, ...inputProps },
    ref,
  ) => {
    const innerRef = useRef<HTMLInputElement | null>(null);
    // 外から渡された ref と、外枠クリックでフォーカスするための内部 ref の両方に入れる
    const setRefs = useCallback(
      (node: HTMLInputElement | null) => {
        innerRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );

    // テキスト入力はマウスのクリックでも :focus-visible になるため、CSS だけではキーボード操作と区別できない。
    // 直前の操作がキーボードのときだけ data-focus-visible を付け、onPanel はそれでリングを出す（React Aria の isTextInput と同じ考え方）
    const [isKeyboardFocus, setIsKeyboardFocus] = useState(false);
    useEffect(() => trackInteractionModality({ onChange: () => {} }), []);
    const { onFocus, onBlur } = inputProps;
    const focusProps = {
      onFocus: (event: React.FocusEvent<HTMLInputElement>) => {
        setIsKeyboardFocus(getInteractionModality() === 'keyboard');
        onFocus?.(event);
      },
      onBlur: (event: React.FocusEvent<HTMLInputElement>) => {
        setIsKeyboardFocus(false);
        onBlur?.(event);
      },
    };
    const focusVisibleAttr = isKeyboardFocus ? '' : undefined;

    if (!prefix && !suffix) {
      return (
        <StyledInput
          size={size}
          appearance={appearance}
          hasError={hasError}
          className={className}
          {...inputProps}
          {...focusProps}
          data-focus-visible={focusVisibleAttr}
          ref={ref}
        />
      );
    }

    // prefix/suffix の余白やアイコンをクリックしても入力欄にフォーカスする（MUI InputBase と同じ方式）。
    // suffix 内のボタン等、操作できる要素のクリックはそのまま通す
    const handleWrapperMouseDown = (
      event: React.MouseEvent<HTMLDivElement>,
    ) => {
      const target = event.target as HTMLElement;
      if (target === innerRef.current) return;
      if (target.closest('button, a, input, select, textarea, [role="button"]'))
        return;
      event.preventDefault();
      innerRef.current?.focus();
    };

    return (
      // biome-ignore lint/a11y/noStaticElementInteractions: マウスで当たる範囲を広げる補助。キーボードは入力欄自体にフォーカスできる
      <div
        className={inputWrapper({
          size,
          appearance,
          hasError,
        })}
        onMouseDown={handleWrapperMouseDown}
        data-focus-visible={focusVisibleAttr}
      >
        {prefix && <span className={inputAddon}>{prefix}</span>}
        {/* 地・サイズ・フォーカス表示は外枠が持つので、input の cva は当てない（styles.ts の inputInner 参照） */}
        <InnerInput
          {...inputProps}
          {...focusProps}
          ref={setRefs}
          className={className ? `${inputInner} ${className}` : inputInner}
        />
        {suffix && <span className={inputAddon}>{suffix}</span>}
      </div>
    );
  },
);

Input.displayName = 'Input';

export type { InputProps };
