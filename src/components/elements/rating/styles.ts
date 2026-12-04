import { css, cva } from '@/styled-system/css';

/**
 * Ratingのルートスタイル
 */
export const ratingRoot = css({
  display: 'flex',
  alignItems: 'center',
});

/**
 * 星ボタンのスタイル
 */
export const ratingButton = css({
  p: '0',
  bg: 'transparent',
  border: 'none',
  cursor: 'pointer',
  transitionProperty: '[transform]',
  transitionDuration: 'faster',
  _hover: {
    transform: '[scale(1.1)]',
  },
  _disabled: {
    cursor: 'default',
    _hover: {
      transform: 'none',
    },
  },
});

/**
 * 星アイコンのサイズ
 */
export const ratingIcon = cva({
  variants: {
    size: {
      sm: { boxSize: 'var(--spacing-4)' },
      md: { boxSize: 'var(--spacing-5)' },
      lg: { boxSize: 'var(--spacing-6)' },
    },
  },
});

/**
 * アイコンカラー
 */
export const colors = {
  filled: 'orange.400',
  empty: 'var(--colors-icon-muted)',
} as const;
