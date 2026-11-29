import { css, cva, cx } from '@/styled-system/css';

export const browse_layout = cva({
  base: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    alignItems: 'start',
    gap: '5',
  },
  variants: {
    isDetailOpen: {
      false: {
        '@container two-pane-shell (min-width: 1072px)': {
          gridTemplateColumns: 'token(sizes.sidePanelWidth) minmax(0, 1fr)',
        },
      },
    },
  },
});

export const browse_filterColumn = css({
  display: 'none',
  '@container two-pane-shell (min-width: 1072px)': {
    display: 'flex',
    flexDirection: 'column',
    maxH: 'desktopContentHeight',
  },
});

export const browse_narrowOnly = css({
  '@container two-pane-shell (min-width: 1072px)': { display: 'none' },
});

export const browse_panel = cva({
  base: {
    minW: '0',
    p: '3.5',
    bg: 'bg.panel',
    boxShadow: 'card.default',
    borderRadius: '7',
  },
  variants: {
    isDetailOpen: {
      false: {
        '@container two-pane-shell (min-width: 1072px)': { p: '7' },
      },
    },
  },
});

export const browse_results = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '4',
});

export const browse_resultHeader = css({
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '2',
});

export const browse_count = css({
  fontSize: 'sm',
  fontWeight: 'semibold',
  color: 'text.title',
});

export const browse_sort = css({
  fontSize: 'xs',
  whiteSpace: 'nowrap',
});

export const browse_chips = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '2',
  fontSize: 'sm',
  color: 'text.secondary',
});

export const browse_chip = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '1.5',
  minH: '8',
  minW: '0',
  maxW: 'full',
  px: '3',
  py: '1',
  bg: 'chip.labelBg',
  boxShadow: 'sm',
  borderRadius: '3',
  color: 'chip.labelText',
  fontWeight: 'semibold',
  textAlign: 'start',
  cursor: 'pointer',
  transitionProperty: '[background-color]',
  transitionDuration: 'fast',
  '& span': { minW: '0', overflowWrap: 'anywhere' },
  '& svg': { flexShrink: '0' },
  _hover: { bg: 'bg.hover' },
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
});

export const browse_cards = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: '4',
});

export const browse_status = css({
  fontSize: 'sm',
  color: 'text.secondary',
});

export const browse_notice = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '2',
  py: '5',
  textAlign: 'center',
  fontSize: 'sm',
  color: 'text.secondary',
});

export const browse_empty = cx(
  browse_notice,
  css({
    p: { base: '6', md: '10' },
    bg: 'card.bg',
    boxShadow: 'card.default',
    borderRadius: '6',
  }),
);

export const browse_emptyTitle = css({
  fontSize: 'md',
  fontWeight: 'semibold',
  color: 'text.title',
});

export const sheetTrigger = cx(
  'group',
  css({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '2',
    minH: '9',
    px: '2.5',
    bg: 'bg.sunken',
    borderRadius: '3',
    fontSize: 'xs',
    color: 'text.body',
    whiteSpace: 'nowrap',
    cursor: 'pointer',
    transitionProperty: '[background-color]',
    transitionDuration: 'fast',
    _hover: { bg: 'card.bg' },
    _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
  }),
);

export const sheetTriggerBadge = css({
  minW: '4.5',
  px: '1.5',
  py: '0.5',
  borderRadius: '2',
  bg: 'primary.default',
  color: 'primary.textOnPrimary',
  fontSize: 'xs',
  fontWeight: 'semibold',
  textAlign: 'center',
});

export const srOnly = css({ srOnly: true });
