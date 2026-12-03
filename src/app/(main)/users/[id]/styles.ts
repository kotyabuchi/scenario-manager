import { css } from '@/styled-system/css';

export const container = css({
  maxW: 'contentWidth.standard',
  mx: 'auto',
  px: '4',
  py: '8',
});

export const title = css({
  fontSize: '2xl',
  fontWeight: 'bold',
  color: 'gray.900',
  mb: '6',
});

export const content = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '6',
});

export const section = css({});

export const notFound = css({
  textAlign: 'center',
  py: '16',
});

export const summary = css({
  display: 'grid',
  gap: '2',
  p: '5',
  borderRadius: '2xl',
  bg: 'bg.card',
  boxShadow: 'card.default',
  color: 'text.body',
  overflowWrap: 'anywhere',
});

export const summary_bio = css({
  whiteSpace: 'pre-wrap',
});
