import { css } from '@/styled-system/css';

/**
 * RadioGroupのルートスタイル
 */
export const radioGroupRoot = css({
  display: 'flex',
  flexDirection: 'column',
});

/**
 * RadioItemのスタイル
 */
export const radioItem = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
  pr: '4',
  cursor: 'pointer',
  _disabled: {
    cursor: 'not-allowed',
    opacity: 'disabled',
  },
});

/**
 * RadioControlのスタイル
 */
export const radioControl = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  w: '5',
  h: '5',
  borderRadius: 'full',
  bg: 'white',
  boxShadow: 'input.default',
  transitionProperty: 'common',
  transitionDuration: 'fast',
  flexShrink: '0',
  _checked: {
    bg: 'primary.500',
    boxShadow: '[none]',
  },
  _disabled: {
    bg: 'gray.200',
    boxShadow: '[none]',
  },
  _focusVisible: {
    outlineWidth: 'thin',
    outlineStyle: 'solid',
    outlineColor: 'border.focus',
    outlineOffset: '0.5',
  },
});

/**
 * RadioIndicatorのスタイル
 */
export const radioIndicator = css({
  w: '2',
  h: '2',
  borderRadius: 'full',
  bg: 'white',
});

/**
 * RadioTextのスタイル
 */
export const radioText = css({
  fontSize: 'sm',
  color: 'gray.700',
  _disabled: {
    color: 'gray.400',
  },
});
