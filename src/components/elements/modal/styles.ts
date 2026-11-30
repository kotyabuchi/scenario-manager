import { css, cva } from '@/styled-system/css';

/**
 * Modal スタイル定義 - 画面設計準拠
 */

export const backdrop = css({
  position: 'fixed',
  inset: '0',
  bg: 'overlay.dark',
  backdropFilter: '[blur(4px)]',
  zIndex: 'overlay',
  _open: {
    animation: '[fadeIn var(--durations-normal) var(--easings-standard-out)]',
  },
  _closed: {
    animation: '[fadeOut var(--durations-normal) var(--easings-standard-in)]',
  },
});

export const positioner = cva({
  base: {
    position: 'fixed',
    inset: '0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 'modal',
    p: { base: '2', md: '4' },
  },
  variants: {
    mobileSheet: {
      true: {
        alignItems: { base: 'flex-end', md: 'center' },
        p: { base: '0', md: '4' },
      },
    },
  },
});

export const content = cva({
  base: {
    bg: 'bg.card',
    borderTopRadius: { base: 'xl', md: '3xl-plus' },
    borderBottomRadius: { base: 'xl', md: '3xl-plus' },
    boxShadow: 'dialog.default',
    outline: 'none',
    w: 'full',
    maxH: { base: '[95dvh]', md: '[90dvh]' },
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    _open: {
      animation:
        '[slideInUp var(--durations-normal) var(--easings-standard-out)]',
    },
    _closed: {
      animation:
        '[slideOutDown var(--durations-normal) var(--easings-standard-in)]',
    },
  },
  variants: {
    size: {
      sm: { maxW: '105' },
      md: { maxW: 'contentWidth.compact' },
      lg: { maxW: 'breakpoint-sm' },
    },
    mobileSheet: {
      true: {
        borderTopRadius: { base: '3xl' },
        borderBottomRadius: { base: 'square' },
        maxH: { base: '[94dvh]', md: '[90dvh]' },
      },
    },
  },
  defaultVariants: {
    size: 'md',
  },
});

export const header = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  p: { base: '5', md: '7' },
  flexShrink: '0',
});

export const title = css({
  fontSize: 'xl',
  fontWeight: 'semibold',
  color: 'text.onRaised',
});

export const body = css({
  p: { base: '5', md: '7' },
  color: 'text.onRaised',
  overflowY: 'auto',
  minH: '0',
  flex: '1',
});

export const footer = css({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: '2',
  p: { base: '4', md: '7' },
  flexShrink: '0',
  bg: 'bg.card',
});

export const divider = css({
  borderTopWidth: 'hairline',
  borderTopStyle: 'solid',
  borderTopColor: 'border.paper',
  m: '0',
});

export const sheetHandle = css({
  display: { base: 'block', md: 'none' },
  w: '10',
  h: '1',
  borderRadius: 'full',
  bg: 'border.default',
  alignSelf: 'center',
  mt: '3',
  mb: '0',
  flexShrink: '0',
});

export const headerDanger = css({
  display: 'flex',
  alignItems: 'center',
  gap: '3',
  p: { base: '4', md: '7' },
  bg: 'error.default',
  borderTopRadius: { base: 'xl', md: '3xl-plus' },
});

export const titleDanger = css({
  fontSize: 'lg',
  fontWeight: 'bold',
  color: 'error.textOnError',
});

export const headerIcon_style = css({
  color: 'error.textOnError',
  flexShrink: '0',
});
