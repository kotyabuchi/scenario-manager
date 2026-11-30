import { defineRecipe } from '@pandacss/dev';

import { controlSizes, fieldBorder, fieldGroupFocusStyles } from '../control';

/** 日付入力欄とカレンダーボタンの外枠。 */
export const datePickerControl = defineRecipe({
  className: 'datePickerControl',
  base: {
    display: 'flex',
    alignItems: 'center',
    ...fieldBorder,
    bg: 'input.bg',
    overflow: 'hidden',
    transitionProperty: 'colors',
    transitionDuration: 'fast',
    transitionTimingFunction: 'ease-out',
    _focusWithin: { outline: 'focusRing' },
    _hover: { bg: 'input.bgHover' },
  },
  variants: {
    size: controlSizes,
    focusStyle: fieldGroupFocusStyles,
  },
  defaultVariants: { size: 'md', focusStyle: 'ring' },
});
