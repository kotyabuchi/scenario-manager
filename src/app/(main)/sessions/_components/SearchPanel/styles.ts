import { css } from '@/styled-system/css';
export const searchPanel = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '4',
  p: { base: '3', md: '4' },
  bg: 'bg.card',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'lightGreen.border',
  borderRadius: '2xl',
  minW: '0',
});
export const searchPanel_keywordLabel = css({ srOnly: true });
export const searchPanel_keyword = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
  px: '3',
  bg: 'bg.input',
  borderRadius: 'lg',
  color: 'icon.default',
  '& > svg': { flexShrink: '0' },
});
export const searchPanel_keywordInput = css({
  flex: '1',
  minW: '0',
  border: 'none',
  bg: 'transparent',
  px: '0',
  shadow: '[none]',
  '&:hover, &:focus': { bg: 'transparent' },
});
export const searchPanel_toggle = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '3',
  w: 'full',
  p: '3',
  minH: '11',
  bg: 'lightGreen.bg',
  color: 'text.body',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'lightGreen.border',
  borderRadius: 'lg',
  fontSize: 'sm',
  fontWeight: 'medium',
  cursor: 'pointer',
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
  '&[aria-expanded=true] > svg': { transform: 'rotate(180deg)' },
});
export const searchPanel_filterHeader = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '3',
  mb: '4',
  '& h2': { fontSize: 'sm', fontWeight: 'semibold', color: 'text.body' },
});
export const searchPanel_reset = css({
  bg: 'transparent',
  border: 'none',
  color: 'primary.text',
  fontSize: 'sm',
  minH: '9',
  cursor: 'pointer',
  textDecoration: 'underline',
  textUnderlineOffset: '4px',
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
});
export const searchPanel_row = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: '4',
  '@container (min-width: 640px)': {
    gridTemplateColumns: 'repeat(2,minmax(0,1fr))',
  },
});
export const searchPanel_field = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1.5',
  minW: '0',
});
export const searchPanel_systemField = css({ minW: '0' });
export const searchPanel_dateField = css({ minW: '0' });
export const searchPanel_statusField = css({ minW: '0' });
export const searchPanel_label = css({
  fontSize: 'sm',
  fontWeight: 'medium',
  color: 'text.secondary',
});
export const searchPanel_dateRow = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
  '& > *:not(span)': { minW: '0', flex: '1' },
});
export const searchPanel_dateSep = css({
  fontSize: 'sm',
  color: 'text.secondary',
});
export const searchPanel_fieldSearchButton = css({
  display: 'flex',
  justifyContent: 'flex-end',
  w: 'full',
});
export const searchPanel_submitButton = css({ px: '4' });

export const searchPanel_filterCount = css({
  ml: '2',
  fontSize: 'xs',
  color: 'primary.text',
});
