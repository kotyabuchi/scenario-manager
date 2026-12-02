import { css } from '@/styled-system/css';

export const skeletonCenteredLine = css({ mx: 'auto', maxW: 'full' });

export const pageContainer = css({
  bg: { base: 'bg.card', md: 'bg.page' },
  minH: 'screen',
  display: 'flex',
  flexDirection: 'column',
});

export const mainContent = css({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'flex-start',
  flex: '1',
  p: { base: '4', md: '8' },
});
