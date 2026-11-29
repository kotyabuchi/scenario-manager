import { css } from '@/styled-system/css';

export const page_create = css({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '2',
  flexShrink: '0',
  minH: '11',
  px: { base: '3', md: '4' },
  borderRadius: 'lg',
  bg: 'primary.default',
  color: 'primary.textOnPrimary',
  fontSize: 'sm',
  fontWeight: 'medium',
  shadow: 'button.primary',
  textDecoration: 'none',
  _hover: { bg: 'primary.hover' },
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
});
export const page_createLabel = css({
  display: { base: 'none', md: 'inline' },
});
export const page_compactLabel = css({
  display: { base: 'inline', md: 'none' },
});
export const page_history = css({
  display: 'flex',
  justifyContent: 'flex-end',
  mb: '4',
});
export const page_historyLink = css({
  display: 'inline-flex',
  gap: '2',
  alignItems: 'center',
  minH: '9',
  fontSize: 'sm',
  color: 'primary.text',
  textDecoration: 'underline',
  textUnderlineOffset: '4px',
  _hover: { color: 'primary.hover' },
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
});
export const page_content = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '5',
  minW: '0',
});

export const page_results = css({ minW: '0' });
