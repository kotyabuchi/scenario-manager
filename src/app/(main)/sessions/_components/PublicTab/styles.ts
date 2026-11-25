import { css } from '@/styled-system/css';

export const contentArea_public = css({
  w: 'full',
  minW: '0',
  display: 'flex',
  flexDirection: 'column',
  gap: '5',
});

export const resultHeader = css({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '2',
});

export const resultHeader_count = css({
  fontSize: '[14px]',
  color: 'gray.500',
});

export const resultHeader_sortArea = css({
  display: 'flex',
  gap: '2',
  alignItems: 'center',
  ml: 'auto',
});

export const resultHeader_sortLabel = css({
  fontSize: '[13px]',
  color: 'gray.500',
  whiteSpace: 'nowrap',
  flexShrink: 0,
});

export const resultEnd = css({
  fontSize: 'xs',
  color: 'text.secondary',
});

export const publicWorkspace = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '4',
  minW: '0',
  p: { base: '3', md: '4' },
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'lightGreen.border',
  borderRadius: '2xl',
  bg: 'bg.card',
  shadow: 'card.default',
  containerType: 'inline-size',
});
