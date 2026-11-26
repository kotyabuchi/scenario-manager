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

// 画面タイトル（現在のセクション名）
export const title = css({
  minW: '0',
  fontSize: 'lg',
  fontWeight: 'bold',
  color: 'text.title',
  whiteSpace: 'nowrap',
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
