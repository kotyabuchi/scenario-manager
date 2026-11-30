import { css } from '@/styled-system/css';

/**
 * NumberInput スタイル定義 - 画面設計準拠
 *
 * 設計書仕様:
 * - ラベル上部
 * - 白背景ボックスに影効果
 * - 左側に値表示/入力エリア
 * - 右側に縦並びの上下ボタン（chevron-up/down）
 */

export const numberInput_root = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
  w: 'full',
  minW: '0',
});

export const numberInput_label = css({
  fontSize: 'sm',
  fontWeight: 'medium',
  color: 'gray.700',
  letterSpacing: 'slightlyLoose',
});

export const numberInput_stepper = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
});

export const numberInput_control = css({
  display: 'flex',
  flexDirection: 'column',
  width: '8',
  flexShrink: '0',
});

export const numberInput_button = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flex: '1',
  w: '8',
  border: 'none',
  bg: 'gray.50',
  color: 'gray.500',
  cursor: 'pointer',
  transitionProperty: 'common',
  transitionDuration: 'fast',
  transitionTimingFunction: 'ease-out',
  _hover: {
    bg: 'gray.100',
    color: 'gray.700',
  },
  _disabled: {
    opacity: 'muted',
    cursor: 'not-allowed',
    _hover: {
      bg: 'gray.50',
    },
  },
});
