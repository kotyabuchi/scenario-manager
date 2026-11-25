import { css } from '@/styled-system/css';

export const loadMore_container = css({
  display: 'flex',
  justifyContent: 'flex-end',
  mt: '3',
});
export const loadMore_button = css({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '1.5',
  minH: '10',
  px: '2',
  py: '1',
  border: 'none',
  bg: 'transparent',
  shadow: '[none]',
  color: 'primary.text',
  fontSize: 'xs',
  fontWeight: 'medium',
  cursor: 'pointer',
  textDecoration: 'underline',
  textUnderlineOffset: '4px',
  _hover: { color: 'primary.hover' },
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
  _disabled: { opacity: 'disabled', cursor: 'default' },
});
