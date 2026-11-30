import { css } from '@/styled-system/css';

export const form = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '5',
});

export const categoryGrid = css({
  display: 'grid',
  gridTemplateColumns: {
    base: 'repeat(2, minmax(0, 1fr))',
    sm: 'repeat(4, minmax(0, 1fr))',
  },
  gap: '2',
});

export const categoryTile = css({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '1.5',
  minH: '16',
  py: '2',
  borderRadius: '2xl',
  borderWidth: 'hairline',
  borderStyle: 'solid',
  borderColor: 'transparent',
  bg: 'bg.subtle',
  color: 'text.body',
  fontSize: 'sm',
  fontWeight: 'semibold',
  textAlign: 'center',
  cursor: 'pointer',
  transitionProperty: 'common',
  transitionDuration: 'fast',
  _hover: {
    bg: 'bg.card',
    borderColor: 'border.subtle',
  },
  _checked: {
    bg: 'bg.card',
    borderColor: 'primary.text',
    color: 'text.title',
  },
  '&:has(input:focus-visible)': {
    outline: 'focusRing',
    outlineOffset: '1',
  },
});

export const notices = css({
  display: 'grid',
  gap: '1',
  fontSize: 'xs',
  color: 'text.secondary',
});

export const serverError = css({
  bg: 'error.subtleHover',
  color: 'error.text',
  p: '3',
  borderRadius: 'lg',
  fontSize: 'sm',
});

export const completion = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '4',
  py: '3',
  textAlign: 'center',
});

export const successMessage = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '3',
  fontSize: 'sm',
  color: 'text.body',
});

export const successIcon = css({
  display: 'grid',
  placeItems: 'center',
  w: '14',
  h: '14',
  borderRadius: '2xl',
  bg: 'bg.success',
  color: 'text.success',
});

export const rateLimitMessage = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1',
  fontSize: 'sm',
  color: 'text.secondary',
});

export const feedbackLink = css({
  display: 'inline-flex',
  alignItems: 'center',
  alignSelf: 'flex-start',
  gap: '1',
  color: 'primary.text',
  textDecoration: 'underline',
});
