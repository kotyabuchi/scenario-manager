import { css } from '@/styled-system/css';

export const pageContainer = css({
  display: 'flex',
  flexDirection: 'column',
  minH: 'screen',
  bg: { base: 'card.bg', md: 'bg.page' },
});

export const mainContent = css({
  display: 'flex',
  flexDirection: 'column',
  gap: { base: '6', md: '8' },
  maxW: '[1120px]',
  w: 'full',
  mx: 'auto',
  px: { base: '4', md: '6', lg: '0' },
  py: { base: '6', md: '8' },
});
