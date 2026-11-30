import { defineRecipe } from '@pandacss/dev';

import { fieldBorder, fieldFocusStyles } from '../control';

/** 最小高さを選べる複数行の入力欄。 */
export const textarea = defineRecipe({
  className: 'textarea',
  jsx: ['Textarea'],
  base: {
    w: 'full',
    px: '3',
    py: '3',
    ...fieldBorder,
    borderRadius: 'control.md',
    bg: 'input.bg',
    color: 'input.text',
    fontSize: 'sm',
    fontFamily: 'body',
    outlineStyle: 'none',
    resize: 'vertical',
    transitionProperty: 'common',
    transitionDuration: 'fast',
    transitionTimingFunction: 'ease-out',
    _hover: {
      bg: 'input.bgHover',
    },
    _focusVisible: {
      outline: 'focusRing',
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
    /** リングに加えてフォーカス時に線と背景を変える場合は field。 */
    focusStyle: fieldFocusStyles,
    /** エラー状態 */
    hasError: {
      true: {
        bg: 'input.bgError',
        borderColor: 'input.errorBorder',
        _focus: { borderColor: 'input.errorBorder' },
      },
    },
    /** 最小高さと余白の段。角丸は全サイズで共通。 */
    size: {
      sm: {
        px: '2',
        py: '2',
        minH: '20',
      },
      md: {
        px: '3',
        py: '3',
        minH: 'multilineField',
      },
      lg: {
        px: '4',
        py: '4',
        minH: '40',
      },
    },
  },
  defaultVariants: {
    size: 'md',
    focusStyle: 'ring',
  },
});
