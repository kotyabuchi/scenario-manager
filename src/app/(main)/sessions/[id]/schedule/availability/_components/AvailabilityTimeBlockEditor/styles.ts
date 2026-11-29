import { css } from '@/styled-system/css';

export const form = css({
  display: 'grid',
  gap: '3',
  containerType: 'inline-size',
});

export const fields = css({ display: 'grid', gap: '3' });

export const inputRow = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  alignItems: 'center',
  gap: '2',
  '@container (min-width: 288px)': {
    gridTemplateColumns: 'minmax(0, 1fr) auto',
  },
});

export const stepButtons = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '1',
  '@container (min-width: 288px) and (max-width: 415px)': {
    flexDirection: 'column',
  },
});

export const duration = css({
  color: 'text.secondary',
  fontSize: 'sm',
  fontVariantNumeric: 'tabular-nums',
});

export const inlineForm = css({
  containerType: 'inline-size',
  display: 'grid',
  gap: '2',
});

export const inlineFields = css({
  display: 'grid',
  gridTemplateColumns: '1fr',
  gap: '2',
  '@container (min-width: 480px)': {
    gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr) auto',
    alignItems: 'end',
  },
});

export const fieldLabel = css({
  display: 'grid',
  minW: '0',
  gap: '1',
  fontSize: 'xs',
  color: 'input.label',
  fontWeight: 'medium',
});

export const input = css({
  width: 'full',
  minW: '0',
  minH: '[40px]',
  px: '3',
  py: '2',
  borderRadius: 'md',
  border: 'soft',
  bg: 'bg.cardHover',
  color: 'input.text',
  fontSize: 'sm',
  _focusVisible: {
    outline: 'focusRing',
  },
});

export const inlineError = css({
  fontSize: 'xs',
  color: 'error.text',
});
