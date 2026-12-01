import { css } from '@/styled-system/css';

export const page_create = css({
  flexShrink: '0',
});
export const page_createLabel = css({
  display: { base: 'none', md: 'inline' },
});
export const page_compactLabel = css({
  display: { base: 'inline', md: 'none' },
});
export const page_content = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '5',
  minW: '0',
});

export const page_results = css({ minW: '0' });
