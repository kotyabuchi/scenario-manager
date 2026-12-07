import { css, cva } from '@/styled-system/css';

export const backdrop = css({
  position: 'fixed',
  inset: '0',
  bg: 'overlay.dark',
  backdropFilter: 'auto',
  backdropBlur: 'xs',
  zIndex: 'overlay',
  animationDuration: 'normal',
  _open: {
    animationName: 'fadeIn',
    animationTimingFunction: 'standardOut',
  },
  _closed: {
    animationName: 'fadeOut',
    animationTimingFunction: 'standardIn',
  },
});

export const positioner = cva({
  base: {
    // 見えている範囲（キーボードを除く）に合わせる。値は useVisualViewportBox が渡す
    position: 'fixed',
    insetInline: '0',
    top: 'var(--visual-viewport-top, 0px)',
    h: 'var(--visual-viewport-height, 100dvh)',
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
    // 外枠（見えている範囲）に対する割合。キーボードが開くと一緒に縮む
    '--dialog-max-height': '90%',
    bg: 'bg.card',
    borderTopRadius: '3xl-plus',
    borderBottomRadius: '3xl-plus',
    boxShadow: 'dialog.default',
    outline: 'none',
    w: 'full',
    maxH: 'var(--dialog-max-height)',
    display: 'flex',
    flexDirection: 'column',
    gap: '4.5',
    pt: { base: '5', md: '7' },
    pb: { base: '5', md: '7' },
    overflow: 'hidden',
    animationDuration: 'normal',
    _open: {
      animationName: 'slideInUp',
      animationTimingFunction: 'standardOut',
    },
    _closed: {
      animationName: 'slideOutDown',
      animationTimingFunction: 'standardIn',
    },
  },
  variants: {
    size: {
      sm: { maxW: 'dialogWidth.sm' },
      md: { maxW: 'dialogWidth.md' },
      lg: { maxW: 'dialogWidth.lg' },
    },
    mobileSheet: {
      true: {
        '--dialog-max-height': { base: '94%', md: '90%' },
        borderTopRadius: { base: '3xl', md: '3xl-plus' },
        borderBottomRadius: { base: 'square', md: '3xl-plus' },
        pt: { base: '0', md: '7' },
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
  gap: '2.5',
  px: { base: '5', md: '7' },
  flexShrink: '0',
});

export const title = css({
  fontSize: 'xl',
  fontWeight: 'semibold',
  color: 'text.body',
});

export const closeButton = css({
  flexShrink: '0',
  _hover: {
    bg: 'bg.subtle',
  },
});

// 本文・失敗の帯・フッターの入れ物。ダイアログでは箱を作らず、本文だけがスクロールしてフッターは下に残る
export const scrollArea = cva({
  base: { display: 'contents' },
  variants: {
    mobileSheet: {
      // スマホのシートでは画面が狭いため、フッターも本文と一緒にスクロールさせる
      true: {
        display: { base: 'flex', md: 'contents' },
        flexDirection: 'column',
        gap: '4.5',
        // フォーカスリングをスクロール領域の端で切らない。
        py: '1',
        my: '-1',
        overflowY: 'auto',
        minH: '0',
        flex: '1',
      },
    },
  },
});

export const body = cva({
  base: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4.5',
    px: { base: '5', md: '7' },
    // フォーカスリングをスクロール領域の端で切らない。
    py: '1',
    my: '-1',
    color: 'text.body',
    overflowY: 'auto',
    minH: '0',
    flex: '1',
  },
  variants: {
    mobileSheet: {
      // スクロールは外側の入れ物に任せ、本文は中身の高さのまま並べる
      true: {
        flex: { base: 'none', md: '1' },
        overflowY: { base: 'visible', md: 'auto' },
      },
    },
  },
});

export const description = css({
  fontSize: 'sm-plus',
  color: 'text.body',
});

export const footer = css({
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'flex-end',
  gap: '2.5',
  px: { base: '5', md: '7' },
  flexShrink: '0',
});

export const alert = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2.5',
  mx: { base: '5', md: '7' },
  px: '3.5',
  py: '3',
  flexShrink: '0',
  borderRadius: '2xl',
  bg: 'bg.error',
  color: 'error.text',
  fontSize: 'sm',
});

export const alertIcon = css({
  flexShrink: '0',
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
