import { css } from '@/styled-system/css';

export const pageContainer = css({
  minH: 'screen',
  bg: 'bg.page',
  px: '3.5',
  md: { px: '5' },
  xl: { px: '7' },
});

export const pageLayout = css({
  display: 'grid',
  maxW: '[1440px]',
  mx: 'auto',
  py: '5',
  gap: '5',
  alignItems: 'start',
  xl: { gridTemplateColumns: 'minmax(0, 1fr) 172px' },
});

export const pageMain = css({
  minW: '0',
  display: 'grid',
  gap: '3.5',
});

export const desktopToc = css({
  display: 'none',
  xl: { display: 'block' },
});

export const tocSticky = css({
  position: 'sticky',
  top: '5',
});

export const tocTitle = css({
  fontSize: 'xs',
  fontWeight: 'semibold',
  color: 'text.secondary',
  mb: '1.5',
  px: '3',
});

export const mobileToc = css({
  position: 'sticky',
  top: '0',
  zIndex: 'sticky',
  display: 'flex',
  justifyContent: 'flex-end',
  xl: { display: 'none' },
});

export const mobileTocTrigger = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '2',
  py: '2',
  px: '2.5',
  borderRadius: 'lg',
  bg: 'bg.card',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.paper',
  color: 'text.body',
  fontSize: 'xs',
  fontWeight: 'semibold',
  cursor: 'pointer',
  transitionProperty: '[background-color, border-color]',
  transitionDuration: 'fast',
  _hover: { borderColor: 'border.paperStrong' },
  _focusVisible: {
    outline: '[2px solid]',
    outlineColor: 'border.focus',
    outlineOffset: '[2px]',
  },
});

export const drawerBackdrop = css({
  position: 'fixed',
  inset: '0',
  bg: 'overlay.dark',
  zIndex: 'overlay',
  _open: {
    animation: '[fadeIn var(--durations-normal) ease-out]',
  },
  _closed: {
    animation: '[fadeOut var(--durations-normal) ease-in]',
  },
});

export const drawerPositioner = css({
  position: 'fixed',
  inset: '0',
  display: 'flex',
  alignItems: 'flex-end',
  justifyContent: 'center',
  zIndex: 'modal',
});

export const drawerContent = css({
  outline: 'none',
  width: 'full',
  maxH: '[85dvh]',
  overflowY: 'auto',
  bg: 'card.bg',
  borderTopLeftRadius: '3.5',
  borderTopRightRadius: '3.5',
  p: '4.5',
  shadow: 'dialog.default',
  _open: {
    animation: '[slideInUp var(--durations-normal) ease-out]',
  },
  _closed: {
    animation: '[slideOutDown var(--durations-normal) ease-in]',
  },
});

export const drawerHeader = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '2.5',
  mb: '3.5',
});
