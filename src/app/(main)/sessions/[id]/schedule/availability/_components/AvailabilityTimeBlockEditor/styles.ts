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
