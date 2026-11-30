import { css } from '@/styled-system/css';

export const container = css({
  maxW: 'contentWidth.standard',
  mx: 'auto',
  px: '4',
  py: '8',
});

export const header = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  mb: '6',
});

export const title = css({
  fontSize: '2xl',
  fontWeight: 'bold',
  color: 'gray.900',
});

export const content = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '6',
});

export const section = css({});
