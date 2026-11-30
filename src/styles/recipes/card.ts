import { defineRecipe } from '@pandacss/dev';

const currentPageColors = {
  bg: 'primary.subtleHover',
  borderColor: 'border.focus',
};

/**
 * カードレシピ - 画面設計準拠
 */
export const card = defineRecipe({
  className: 'card',
  base: {
    display: 'flex',
    flexDirection: 'column',
    bg: 'bg.card',
    borderWidth: 'hairline',
    borderStyle: 'solid',
    borderColor: 'border.paper',
    boxShadow: 'none',
  },
  variants: {
    interactive: {
      true: {
        cursor: 'pointer',
        transitionProperty: 'background-color, border-color',
        transitionDuration: 'fast',
        _hover: {
          bg: 'bg.cardHover',
          borderColor: 'border.paperStrong',
        },
        _currentPage: {
          ...currentPageColors,
          _hover: currentPageColors,
        },
        _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
      },
    },
    radius: {
      md: { borderRadius: '3xl-minus' },
      lg: { borderRadius: '3xl' },
    },
    overflow: {
      hidden: { overflow: 'hidden' },
      visible: { overflow: 'visible' },
    },
    padding: {
      none: { p: '0' },
      sm: { p: '3' },
      md: { p: '4' },
      lg: { p: '6' },
    },
  },
  defaultVariants: {
    radius: 'lg',
    overflow: 'hidden',
    padding: 'lg',
  },
});
