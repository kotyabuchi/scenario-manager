import { css } from '@/styled-system/css';

/**
 * Switchのルートスタイル
 */
export const switchRoot = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
  cursor: 'pointer',
  _disabled: {
    cursor: 'not-allowed',
    opacity: 'disabled',
  },
});

/**
 * Switchのコントロールスタイル
 */
export const switchControl = css({
  position: 'relative',
  w: '11',
  h: '6',
  borderRadius: 'full',
  bg: 'gray.200',
  transitionProperty: 'common',
  transitionDuration: 'fast',
  _checked: {
    bg: 'primary.500',
  },
});

/**
 * Switchのサムスタイル
 */
export const switchThumb = css({
  position: 'absolute',
  // 地（高さ 24px）の上下左右に 2px ずつ空けて、つまみを中央に置く
  top: '0.5',
  left: '0.5',
  w: '5',
  h: '5',
  borderRadius: 'lg-plus',
  bg: 'white',
  boxShadow: '[0 1px 2px rgba(0, 0, 0, 0.12)]',
  transitionProperty: 'common',
  transitionDuration: 'fast',
  _checked: {
    transform: '[translateX(20px)]',
  },
});

/**
 * Switchのラベルスタイル
 */
export const switchLabel = css({
  fontSize: 'sm',
  fontWeight: 'medium',
  color: 'text.neutral',
  letterSpacing: 'slightlyLoose',
  _disabled: {
    color: 'gray.400',
  },
});
