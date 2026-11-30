import { css, cva } from '@/styled-system/css';

/**
 * ToggleGroupルートスタイル
 */
export const toggleGroupRoot = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(var(--spacing-10), 1fr))',
  minWidth:
    '[calc(var(--toggle-group-item-count) * var(--spacing-10) + var(--spacing-2))]',
  gap: '1',
  padding: '1',
  bg: 'gray.100',
  borderRadius: 'md',
});

/**
 * ToggleGroupアイテムスタイル
 */
export const toggleGroupItem = cva({
  base: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    px: '2.5',
    borderRadius: 'sm',
    cursor: 'pointer',
    transitionProperty: 'common',
    transitionDuration: 'fast',
    bg: 'transparent',
    border: 'none',
    outlineColor: 'primary.default',
    outlineOffset: '0.5',
    _disabled: {
      color: 'gray.300',
      cursor: 'not-allowed',
    },
  },
  variants: {
    variant: {
      default: {
        height: '10',
        color: 'gray.400',
        '&[data-state=on]': {
          bg: 'white',
          boxShadow: 'sm',
          color: 'gray.800',
          fontWeight: 'bold',
        },
        '&:hover&:not([data-state=on])': {
          color: 'gray.500',
          bg: 'gray.200',
          fontWeight: 'medium',
        },
      },
      wrapped: {
        flexGrow: '1',
        flexShrink: '0',
        minH: '9',
        whiteSpace: 'nowrap',
        fontSize: 'xs',
        color: 'text.body',
        '&[data-state=on]': {
          bg: 'bg.card',
          boxShadow: 'sm',
          color: 'text.title',
          fontWeight: 'bold',
        },
        '&:hover:not([data-state=on]):not(:disabled)': {
          bg: 'bg.input',
        },
        _focusVisible: { outline: 'focusRing' },
      },
    },
  },
});

export const wrappedToggleGroupRoot = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '1',
  p: '1',
  bg: 'bg.muted',
  borderRadius: 'md',
});
