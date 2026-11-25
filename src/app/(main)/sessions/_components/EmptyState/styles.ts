import { css } from '@/styled-system/css';

export const emptyState = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  flex: '[1]',
  minH: { base: '[240px]', md: '[400px]' },
  gap: '3',
  py: '6',
  textAlign: 'center',
});

export const emptyState_icon = css({
  w: '[48px]',
  h: '12',
  color: 'icon.muted',
});

export const emptyState_title = css({
  fontSize: '[16px]',
  color: 'text.body',
});

export const emptyState_subtitle = css({
  fontSize: '[13px]',
  color: 'text.secondary',
});
