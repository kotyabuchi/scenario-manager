import { css } from '@/styled-system/css';

export const visibility_row = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '4',
});

export const visibility_text = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1',
});

export const visibility_label = css({
  fontSize: 'sm',
  fontWeight: 'bold',
  color: 'text.title',
});

export const visibility_description = css({
  fontSize: 'xs',
  color: 'text.secondary',
});
