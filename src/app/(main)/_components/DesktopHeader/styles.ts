import { css } from '@/styled-system/css';

/**
 * DesktopHeader スタイル（モック scenario-list.mock.html の header）
 *
 * 背景（bg.page）の上に直接置く。面・影は持たない。
 * 高さは MainLayoutContent が使うビューポート高の計算（sizes.desktopContentHeight）と揃える。
 */
export const header = css({
  display: 'none',
  lg: { display: 'flex' },
  alignItems: 'center',
  gap: '3.5',
  height: '14',
  px: '2',
  flexShrink: '0',
});

export const title = css({
  display: 'flex',
  alignItems: 'baseline',
  gap: '2',
  minW: '0',
  fontSize: 'lg',
  color: 'text.secondary',
  whiteSpace: 'nowrap',
});

export const section = css({
  color: 'text.title',
  fontWeight: 'bold',
});

export const actions = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2.5',
  ml: 'auto',
});

export const avatarTrigger = css({
  borderRadius: 'full',
  cursor: 'pointer',
  _focusVisible: {
    outline: 'focusRing',
    outlineOffset: '[2px]',
  },
});
