import { css, cx } from '@/styled-system/css';

export const panel = css({
  display: 'flex',
  flexDirection: 'column',
  minW: '0',
  minH: '0',
  bg: 'bg.panel',
  boxShadow: 'card.default',
  borderRadius: '7',
  overflow: 'hidden',
});

export const scrollArea = css({ flex: '1', minH: '0' });

export const body = css({
  px: '5',
  py: '6',
});

export const stack = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '5',
});

export const header = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '2.5',
});

export const title = css({
  fontSize: 'lg',
  fontWeight: 'semibold',
  letterSpacing: 'tight',
  color: 'text.title',
});

const clearButton = css({
  flexShrink: '0',
  marginInlineStart: 'auto',
  minH: '8',
  px: '2',
  borderRadius: '2',
  fontSize: 'xs',
  fontWeight: 'semibold',
  color: 'text.secondary',
  cursor: 'pointer',
  transitionProperty: '[background-color, color]',
  transitionDuration: 'fast',
  _hover: { bg: 'bg.hover', color: 'text.body' },
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
});

export const clearButtonClassName = cx('group', clearButton);

export const fieldset = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
  minW: '0',
  border: 'none',
});

export const legend = css({
  px: '1',
  pb: '2',
  color: 'text.secondary',
  fontSize: 'sm',
  fontWeight: 'semibold',
});

export const phaseOption = css({
  minH: '11',
  px: '3',
  py: '2',
  borderRadius: 'xl',
  bg: 'card.bg',
  '& [data-part=label]': { flex: '1', minW: '0' },
});

export const phaseLabel = css({
  display: 'flex',
  alignItems: 'baseline',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  columnGap: '2',
});

export const systems = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '2',
});

export const dateRow = css({
  display: 'grid',
  gridTemplateColumns: '[auto minmax(0, 1fr)]',
  alignItems: 'center',
  gap: '2',
});

export const dateLabel = css({
  pl: '1',
  color: 'text.secondary',
  fontSize: 'sm',
});

export const hint = css({
  color: 'text.secondary',
  fontSize: 'xs',
});

export const dateHint = cx(hint, css({ px: '1' }));

export const dateError = css({
  px: '1',
  color: 'text.error',
  fontSize: 'xs',
});

export const srOnly = css({ srOnly: true });
