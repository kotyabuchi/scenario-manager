import { css, cva, cx } from '@/styled-system/css';

export const compactList_root = css({
  display: 'flex',
  flexDirection: 'column',
  height: 'desktopContentHeight',
  minW: '0',
  bg: 'bg.panel',
  shadow: 'card.default',
  borderRadius: '7',
  overflow: 'hidden',
});

export const compactList_header = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
  px: '5.5',
  pt: '4.5',
  pb: '3.5',
});

export const compactList_backLink = cx(
  'group',
  css({
    alignSelf: 'flex-start',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '2',
    py: '2',
    borderRadius: 'md',
    color: 'text.body',
    fontSize: 'xs',
    _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
  }),
);

export const compactList_titleRow = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '2',
});

export const compactList_heading = css({
  fontSize: 'lg',
  fontWeight: 'semibold',
  color: 'text.title',
});

export const compactList_summary = css({
  color: 'text.secondary',
  fontSize: 'xs',
  overflowWrap: 'anywhere',
  lineClamp: 3,
});

export const compactList_body = css({ flex: '1', minHeight: '0' });

export const compactList_viewport = css({ px: '1.5', pb: '4' });

export const compactList_rows = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1',
  listStyle: 'none',
});

export const compactList_notice = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: '3',
  p: '3',
  fontSize: 'sm',
  color: 'text.secondary',
});

export const compactRow_link = css({
  display: 'flex',
  alignItems: 'flex-start',
  gap: '3',
  p: '3',
  borderRadius: '4.5',
  color: 'text.body',
  transitionProperty: '[background-color]',
  transitionDuration: 'fast',
  _hover: { bg: 'bg.hover' },
  _currentPage: { bg: 'bg.card' },
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
});

export const compactRow_date = cva({
  base: {
    display: 'flex',
    flexShrink: 0,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    w: '11',
    h: '12',
    borderRadius: '3',
    bg: 'bg.subtle',
    fontSize: '2xs',
    lineHeight: 'tight',
  },
  variants: {
    isPending: {
      true: {
        bg: 'transparent',
        borderWidth: '1px',
        borderStyle: 'dashed',
        borderColor: 'border.subtle',
        color: 'text.secondary',
      },
    },
  },
});

export const compactRow_day = css({ fontSize: 'md', fontWeight: 'semibold' });

export const compactRow_content = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5',
  minW: '0',
  fontSize: 'xs',
  overflowWrap: 'anywhere',
});

export const compactRow_system = css({ color: 'text.secondary' });

export const compactRow_title = css({
  color: 'text.title',
  fontSize: 'sm',
  fontWeight: 'semibold',
  lineHeight: 'snug',
  '[aria-current="page"] &': { fontWeight: 'bold' },
});

export const srOnly = css({ srOnly: true });
