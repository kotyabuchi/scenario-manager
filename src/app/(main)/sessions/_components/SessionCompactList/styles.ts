import { css, cva, cx } from '@/styled-system/css';

export const compactList_preview = css({ w: 'sidePanelWidth', maxW: 'full' });

export const compactList_header = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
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

export const srOnly = css({ srOnly: true });

export const compactList_groups = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '4',
});

export const compactGroup_section = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1',
});

export const compactGroup_heading = css({
  px: '3',
  fontSize: 'xs',
  fontWeight: 'semibold',
  color: 'text.secondary',
});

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
  alignItems: 'center',
  minW: '0',
  gap: '3',
  p: '2',
  borderRadius: '2xl-plus',
  color: 'text.body',
  transitionProperty: 'background',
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
    h: '11',
    borderRadius: 'xl',
    fontSize: '2xs',
    lineHeight: 'tight',
  },
  variants: {
    state: {
      confirmed: { bg: 'bg.subtle' },
      selected: { bg: 'primary.default', color: 'primary.textOnPrimary' },
      pending: {
        border: 'pending',
        color: 'text.secondary',
        fontWeight: 'semibold',
      },
    },
  },
});

export const compactRow_day = css({
  fontSize: 'md',
  fontWeight: 'semibold',
  fontVariantNumeric: 'tabular-nums',
});

export const compactRow_content = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5',
  minW: '0',
});

export const compactRow_title = css({
  truncate: true,
  color: 'text.title',
  fontSize: 'sm',
  lineHeight: 'snug',
  '[aria-current="page"] &': { fontWeight: 'bold' },
});

export const compactRow_details = css({
  truncate: true,
  color: 'text.secondary',
  fontSize: 'xs',
});
