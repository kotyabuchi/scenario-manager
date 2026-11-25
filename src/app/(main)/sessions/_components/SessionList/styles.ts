import { css } from '@/styled-system/css';

export const publicCardsGrid = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: '4',
  '@container (min-width: 600px)': {
    gridTemplateColumns: 'repeat(2,minmax(0,1fr))',
  },
});

export const mySessionListContainer = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: '4',
  '@container (min-width: 600px)': {
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  },
});
