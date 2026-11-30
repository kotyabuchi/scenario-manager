import { css } from '@/styled-system/css';

export const contentArea_upcoming = css({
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

export const resultHeader_sortArea = css({
  display: 'flex',
  gap: '2',
  alignItems: 'center',
  ml: 'auto',
});

export const resultHeader_sortLabel = css({
  fontSize: '[13px]',
  color: 'text.secondary',
  whiteSpace: 'nowrap',
  flexShrink: 0,
});

export const sessionSection = css({
  minW: '0',
  bg: 'bg.card',
  borderWidth: 'hairline',
  borderStyle: 'solid',
  borderColor: 'lightGreen.border',
  borderRadius: '2xl',
  shadow: 'card.default',
  p: { base: '3', md: '3.5' },
  containerType: 'inline-size',
});
export const sectionHeader = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '2',
  px: '3',
  py: '2.5',
  mb: '3.5',
  bg: 'bg.page',
  borderRadius: 'lg',
});
export const sectionTitle = css({
  fontSize: { base: 'md', md: 'lg' },
  fontWeight: 'semibold',
  color: 'text.title',
  minW: '0',
});
export const sectionNote = css({
  fontSize: 'xs',
  color: 'text.secondary',
  textAlign: 'right',
  flexShrink: '0',
});
