import { css, cva } from '@/styled-system/css';

export const sidebarList = css({
  display: 'grid',
  gap: '2',
});

export const sidebarItemButton = cva({
  base: {
    width: 'full',
    textAlign: 'left',
    borderRadius: 'lg',
    borderWidth: 'hairline',
    borderStyle: 'solid',
    p: '3',
    display: 'grid',
    gap: '1',
    cursor: 'pointer',
    transitionProperty: 'common',
    transitionDuration: 'fast',
    _focusVisible: {
      outline: 'focusRing',
    },
  },
  variants: {
    state: {
      default: {
        bg: 'bg.cardHover',
        border: 'soft',
        _hover: {
          bg: 'bg.sunken',
          borderColor: 'border.subtle',
        },
      },
      selected: {
        bg: 'bg.success',
        borderColor: 'primary.300',
        _hover: {
          bg: 'primary.subtle',
        },
      },
      partial: {
        bg: 'warning.subtle',
        borderColor: 'warning.default',
        _hover: {
          borderColor: 'warning.hover',
        },
      },
    },
  },
  defaultVariants: {
    state: 'default',
  },
});

export const recommendationCheck = css({
  display: 'grid',
  placeItems: 'center',
  flexShrink: '0',
  marginInlineStart: 'auto',
  width: '5',
  height: '5',
  border: 'soft',
  borderRadius: 'lg',
  fontSize: 'sm',
  '&[data-state="selected"], &[data-state="partial"]': {
    color: 'text.title',
    borderColor: 'border.focus',
  },
});

export const sidebarItemMeta = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '1.5',
  alignItems: 'center',
  fontSize: 'xs',
  color: 'text.secondary',
});

export const recommendationError = css({
  rounded: 'lg',
  px: '3',
  py: '2.5',
  fontSize: 'sm',
  borderWidth: 'hairline',
  borderStyle: 'solid',
  bg: 'bg.error',
  color: 'error.text',
  borderColor: 'border.error',
});
