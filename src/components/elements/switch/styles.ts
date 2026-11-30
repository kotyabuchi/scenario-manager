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
  top: '[3px]',
  left: '[3px]',
  w: '4.5',
  h: '4.5',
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
