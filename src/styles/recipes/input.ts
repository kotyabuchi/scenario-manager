import { defineRecipe, defineSlotRecipe } from '@pandacss/dev';

import {
  controlSizes,
  fieldBorder,
  fieldFocusStyles,
  fieldGroupFocusStyles,
} from '../control';

export type ControlSize = keyof typeof controlSizes;
export type FieldFocusStyle = keyof typeof fieldFocusStyles;

/** 単体と外枠付きの入力欄で共有するベーススタイル。 */
const sharedBase = {
  w: 'full',
  px: '3',
  ...fieldBorder,
  bg: 'input.bg',
  color: 'input.text',
  fontSize: 'sm',
  fontFamily: 'body',
  transitionProperty: 'common',
  transitionDuration: 'fast',
  transitionTimingFunction: 'ease-out',
  _hover: {
    bg: 'input.bgHover',
  },
  '&[data-invalid]': {
    bg: 'input.bgError',
    borderColor: 'input.errorBorder',
  },
} as const;

/** 単一のテキスト入力欄。 */
export const input = defineRecipe({
  className: 'input',
  jsx: ['Input'],
  base: {
    ...sharedBase,
    outlineStyle: 'none',
    _focusVisible: {
      outline: 'focusRing',
    },
    _placeholder: {
      color: 'input.placeholder',
    },
    _readOnly: { bg: 'input.bgReadonly' },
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
    focusStyle: fieldFocusStyles,
    size: controlSizes,
  },
  defaultVariants: {
    size: 'md',
    focusStyle: 'ring',
  },
});

/** アイコンや補助要素と入力欄を一つの外枠に配置する。 */
export const inputGroup = defineSlotRecipe({
  className: 'inputGroup',
  slots: ['root', 'input', 'addon'],
  base: {
    root: {
      ...sharedBase,
      display: 'flex',
      alignItems: 'center',
      gap: '2',
      cursor: 'text',
      '&:has(input:focus-visible)': {
        outline: 'focusRing',
      },
      '&:has(input[readonly])': { bg: 'input.bgReadonly' },
      '&:has(input:disabled)': {
        opacity: 'disabled',
        cursor: 'not-allowed',
        bg: 'input.bgDisabled',
        _hover: {
          bg: 'input.bgDisabled',
        },
      },
    },
    input: {
      flex: '1',
      minWidth: '0',
      h: 'full',
      p: '0',
      border: 'none',
      bg: 'transparent',
      color: 'input.text',
      // preflight の font: inherit で外枠の文字サイズを継承する。
      fontFamily: 'body',
      outlineStyle: 'none',
      _placeholder: { color: 'input.placeholder' },
      _disabled: { cursor: 'not-allowed' },
    },
    addon: {
      display: 'flex',
      alignItems: 'center',
      flexShrink: 0,
      color: 'input.placeholder',
    },
  },
  variants: {
    size: {
      xs: { root: controlSizes.xs },
      sm: { root: controlSizes.sm },
      md: { root: controlSizes.md },
      lg: { root: controlSizes.lg },
    },
    focusStyle: {
      ring: {},
      field: { root: fieldGroupFocusStyles.field },
    },
  },
  defaultVariants: { size: 'md', focusStyle: 'ring' },
});
