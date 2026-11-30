import { css, cx } from '@/styled-system/css';

export const header = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
});

export const backLink = cx(
  'group',
  css({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '1',
    alignSelf: 'center',
    flexShrink: 0,
    py: '2',
    color: 'text.body',
    fontSize: 'xs',
    fontWeight: 'semibold',
    _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
  }),
);

export const summary = css({
  color: 'text.secondary',
  fontSize: 'xs',
  overflowWrap: 'anywhere',
  lineClamp: 3,
});

export const rows = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1',
  listStyle: 'none',
});

export const notice = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: '3',
  py: '3',
  fontSize: 'sm',
  color: 'text.secondary',
});

export const row = cx(
  'group',
  css({
    position: 'relative',
    display: 'grid',
    gridTemplateColumns: 'auto minmax(0, 1fr)',
    alignItems: 'start',
    gap: '3',
    p: '3',
    borderRadius: '2xl-plus',
    borderWidth: 'hairline',
    borderStyle: 'solid',
    borderColor: 'transparent',
    color: 'text.body',
    transitionProperty: 'common',
    transitionDuration: 'fast',
    _hover: { bg: 'bg.hover' },
    '&:has([aria-current="page"])': {
      bg: 'bg.card',
      borderColor: 'border.subtle',
    },
  }),
);

export const votes = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  minW: '10',
  h: '12',
  px: '1',
  borderRadius: 'xl',
  bg: 'bg.subtle',
  fontSize: 'sm',
  fontVariantNumeric: 'tabular-nums',
  lineHeight: 'tight',
});

export const rowContent = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1',
  overflowWrap: 'anywhere',
});

export const metadata = css({ color: 'text.secondary', fontSize: 'xs' });

export const titleLink = css({
  color: 'text.title',
  fontSize: 'sm',
  fontWeight: 'semibold',
  lineHeight: 'snug',
  _after: {
    content: '""',
    position: 'absolute',
    inset: '0',
    borderRadius: '2xl-plus',
  },
  _focusVisible: {
    outline: 'none',
    '&::after': { outline: 'focusRing', outlineOffset: '0.5' },
  },
});

export const srOnly = css({ srOnly: true });
