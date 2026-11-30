import { defineSlotRecipe } from '@pandacss/dev';

import {
  controlSizes,
  fieldBorder,
  fieldFocusStyles,
  fieldGroupFocusStyles,
} from '../control';

const numberInputInputBase = {
  flex: '1',
  minWidth: '0',
  px: '3',
  py: '2',
  color: 'input.text',
  fontSize: 'sm',
  fontFamily: 'body',
  outline: 'none',
  _placeholder: {
    color: 'input.placeholder',
  },
  _disabled: {
    opacity: 'disabled',
    cursor: 'not-allowed',
  },
} as const;

/** 縦型と左右ステッパーの数値入力欄。 */
export const numberInput = defineSlotRecipe({
  className: 'numberInput',
  slots: ['wrapper', 'input', 'stepperInput'],
  base: {
    wrapper: {
      display: 'flex',
      alignItems: 'stretch',
      ...fieldBorder,
      bg: 'white',
      overflow: 'hidden',
      _focusWithin: { outline: 'focusRing' },
    },
    input: numberInputInputBase,
    stepperInput: {
      ...numberInputInputBase,
      ...fieldBorder,
      bg: 'bg.sunken',
      textAlign: 'center',
      fontVariantNumeric: 'tabular-nums',
      fontWeight: 'semibold',
      _focusVisible: { outline: 'focusRing' },
    },
  },
  variants: {
    size: {
      xs: { wrapper: controlSizes.xs, stepperInput: controlSizes.xs },
      sm: { wrapper: controlSizes.sm, stepperInput: controlSizes.sm },
      md: { wrapper: controlSizes.md, stepperInput: controlSizes.md },
      lg: { wrapper: controlSizes.lg, stepperInput: controlSizes.lg },
    },
    focusStyle: {
      ring: { wrapper: { boxShadow: 'md' } },
      field: {
        wrapper: fieldGroupFocusStyles.field,
        stepperInput: fieldFocusStyles.field,
      },
    },
  },
  defaultVariants: { size: 'md', focusStyle: 'ring' },
});
