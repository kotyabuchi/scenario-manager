import { css, cva } from '@/styled-system/css';

import type { SystemStyleObject } from '@/styled-system/types';

/** input / inputWrapper 共通のベーススタイル */
const sharedBase = {
  w: 'full',
  h: '[44px]',
  px: '3',
  border: 'none',
  borderRadius: 'md',
  bg: 'input.bg',
  color: 'input.text',
  fontSize: '[14px]',
  fontFamily: 'body',
  transitionProperty: 'common',
  transitionDuration: 'fast',
  transitionTimingFunction: 'ease-out',
  _hover: {
    bg: 'input.bgHover',
  },
} satisfies SystemStyleObject;

/** input / inputWrapper 共通のサイズバリアント */
const sizeVariants = {
  sm: {
    h: '9',
    fontSize: '[13px]',
  },
  md: {
    h: '[44px]',
    fontSize: '[14px]',
  },
  lg: {
    h: '12',
    fontSize: '[14px]',
  },
} satisfies Record<string, SystemStyleObject>;

/**
 * Input スタイル定義 - 画面設計準拠
 */
export const input = cva({
  base: {
    ...sharedBase,
    outline: 'none',
    _focusVisible: {
      outline: '[2px solid]',
      outlineColor: 'border.focus',
    },
    _placeholder: {
      color: 'input.placeholder',
    },
    _disabled: {
      opacity: 'disabled',
      cursor: 'not-allowed',
      bg: 'input.bgDisabled',
      _hover: {
        bg: 'input.bgDisabled',
      },
    },
  },
  variants: {
    /** エラー状態 */
    hasError: {
      true: {
        bg: 'input.bgError',
        outline: '[1px solid]',
        outlineColor: 'input.errorBorder',
        _focusVisible: {
          outlineColor: 'input.errorBorder',
        },
      },
    },
    /** 見た目 */
    appearance: {
      // 白い面（カード・ダイアログ）の上に置く：灰色の地（既定）
      onCard: {},
      // 暗めの背景（ページ背景・パネル）の上に置く：白い地。フォーカスは内側の影
      onPanel: {
        bg: 'card.bg',
        _hover: { bg: 'bg.cardHover' },
        // クリック・キーボードを問わず、フォーカス中は内側の影で示す
        _focus: {
          outline: 'none',
          bg: 'bg.cardHover',
          boxShadow: 'input.focusInset',
        },
        // クリック時はリングを出さない（base の _focusVisible と同じ条件で打ち消す。cva は同じ条件のキーを上書きしてから CSS を作る）
        _focusVisible: { outline: 'none' },
        // キーボード操作で入ったときだけリング（Input が data-focus-visible を付ける）。詳細度を上げるため :focus-visible と組み合わせる
        '&[data-focus-visible]:focus-visible': {
          outline: '[2px solid]',
          outlineColor: 'border.focus',
        },
      },
    },
    /** サイズバリアント */
    size: sizeVariants,
  },
  defaultVariants: {
    size: 'md',
    appearance: 'onCard',
  },
});

/**
 * prefix/suffix 使用時の内部 input スタイル
 *
 * 地・枠・フォーカス表示・サイズは外枠（inputWrapper）が持つ。`input` の cva を重ねると
 * 同じ層の atomic クラスどうしが CSS の出力順で競合する（灰色の地が透ける）ため、内部 input には当てない。
 */
export const inputInner = css({
  flex: '1',
  minWidth: '0',
  h: 'full',
  p: '0',
  border: 'none',
  bg: 'transparent',
  color: 'input.text',
  fontSize: '[inherit]',
  fontFamily: 'body',
  outline: 'none',
  _placeholder: { color: 'input.placeholder' },
  _disabled: { cursor: 'not-allowed' },
});

/** prefix/suffix ラッパーコンテナ */
export const inputWrapper = cva({
  base: {
    ...sharedBase,
    display: 'flex',
    alignItems: 'center',
    gap: '2',
    cursor: 'text',
    '&:has(input:focus-visible)': {
      outline: '[2px solid]',
      outlineColor: 'border.focus',
    },
    '&:has(input:disabled)': {
      opacity: 'disabled',
      cursor: 'not-allowed',
      bg: 'input.bgDisabled',
      _hover: {
        bg: 'input.bgDisabled',
      },
    },
  },
  variants: {
    /** エラー状態 */
    hasError: {
      true: {
        bg: 'input.bgError',
        outline: '[1px solid]',
        outlineColor: 'input.errorBorder',
        '&:has(input:focus-visible)': {
          outlineColor: 'input.errorBorder',
        },
      },
    },
    /** 見た目 */
    appearance: {
      // 白い面（カード・ダイアログ）の上に置く：灰色の地（既定）
      onCard: {},
      // 暗めの背景（ページ背景・パネル）の上に置く：白い地。フォーカスは内側の影
      onPanel: {
        bg: 'card.bg',
        _hover: { bg: 'bg.cardHover' },
        // クリック・キーボードを問わず、フォーカス中は内側の影で示す
        _focusWithin: {
          outline: 'none',
          bg: 'bg.cardHover',
          boxShadow: 'input.focusInset',
        },
        // クリック時はリングを出さない。base の `&:has(input:focus-visible)` と同じ条件で打ち消す
        // （別の条件で書くと、詳細度の高い base 側のリングが勝つ）
        '&:has(input:focus-visible)': { outline: 'none' },
        // キーボード操作で入ったときだけリング（Input が data-focus-visible を付ける）
        '&[data-focus-visible]:has(input:focus-visible)': {
          outline: '[2px solid]',
          outlineColor: 'border.focus',
        },
      },
    },
    /** サイズバリアント */
    size: sizeVariants,
  },
  defaultVariants: {
    size: 'md',
    appearance: 'onCard',
  },
});

/** prefix/suffix の addon スタイル */
export const inputAddon = css({
  display: 'flex',
  alignItems: 'center',
  flexShrink: 0,
  color: 'input.placeholder',
});
