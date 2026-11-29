import { css } from '@/styled-system/css';

export const emptyState = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  flex: '[1]',
  minH: { base: '60', md: '[400px]' },
  gap: '3',
  py: '6',
  textAlign: 'center',
});

export const emptyState_icon = css({
  w: '12',
  h: '12',
  color: 'icon.muted',
});

export const emptyState_title = css({
  fontSize: 'md',
  color: 'text.body',
});

export const emptyState_subtitle = css({
  fontSize: '[13px]',
  color: 'text.secondary',
});
