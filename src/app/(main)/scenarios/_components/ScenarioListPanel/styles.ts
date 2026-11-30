import { css, cx } from '@/styled-system/css';
import { underlineLabel } from '@/styles/interaction';

/**
 * ScenarioListPanel（シナリオ一覧）スタイル
 *
 * 広いとき: 左に常設の絞り込みパネル（幅 sizes.sidePanelWidth）、右に一覧パネル。
 * 狭いとき: 絞り込みパネルを隠し、一覧の見出し行の「絞り込み」ボタン（シート）に切り替える。
 * 判定はこのパネル自身の幅（コンテナクエリ）。2ペインに切り替わる幅（1072px）と揃える。
 */
// コンテナクエリの基準。コンテナ自身にはクエリが効かないため、2列のグリッド（layout）とは要素を分ける
export const container = css({
  containerType: 'inline-size',
  containerName: 'scenario-list',
  minWidth: '0',
});

export const layout = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: '5',
  alignItems: 'start',
  minWidth: '0',
  '@container scenario-list (min-width: 1072px)': {
    gridTemplateColumns: 'token(sizes.sidePanelWidth) minmax(0, 1fr)',
  },
});

// 絞り込みパネルの列。広いときだけ表示し、画面の高さに収める（超えた分はパネルの中でスクロールする）
export const filterColumn = css({
  display: 'none',
  '@container scenario-list (min-width: 1072px)': {
    display: 'flex',
    flexDirection: 'column',
    maxHeight: 'desktopContentHeight',
  },
});

// 狭いときだけ出す「絞り込み」ボタン
export const narrowOnly = css({
  '@container scenario-list (min-width: 1072px)': { display: 'none' },
});

export const panelBody = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '5',
});

export const countBadge = css({
  px: '2',
  py: '0.5',
  borderRadius: 'lg',
  bg: 'bg.muted',
  fontSize: 'sm',
  fontWeight: 'semibold',
  color: 'text.title',
});

export const srOnly = css({ srOnly: true });

export const sortSelectWrapper = css({
  width: '32',
});

export const searchArea = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1.5',
});

// 「検索の書き方」の入口。押せる範囲は文字の分だけ（行いっぱいに広げない）
const searchHelpTrigger = css({
  alignSelf: 'flex-start',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '1',
  px: '1',
  borderRadius: 'sm',
  fontSize: 'xs',
  color: 'text.secondary',
  cursor: 'pointer',
  transitionProperty: '[color]',
  transitionDuration: 'fast',
  transitionTimingFunction: 'default',
  _hover: { color: 'text.body' },
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
});

export const searchHelpTriggerClassName = cx('group', searchHelpTrigger);

export const searchHelpTriggerLabel = underlineLabel;

// ===== 検索の書き方（ダイアログの中身） =====

const helpCode = {
  px: '1',
  borderRadius: 'sm',
  bg: 'bg.muted',
  color: 'text.title',
  fontFamily: 'mono',
  fontSize: 'xs',
} as const;

export const searchHelp = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '5',
  fontSize: 'sm',
  color: 'text.body',
  lineHeight: 'relaxed',
  '& code': helpCode,
  '& kbd': { ...helpCode, fontFamily: 'body', fontWeight: 'medium' },
});

export const searchHelpSection = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1.5',
});

export const searchHelpHeading = css({
  fontSize: 'sm',
  fontWeight: 'semibold',
  color: 'text.title',
});

export const searchHelpKeys = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2.5',
});

export const searchHelpKeyRow = css({
  display: 'grid',
  gridTemplateColumns: '1fr',
  gap: '0.5',
  sm: { gridTemplateColumns: '[9rem minmax(0, 1fr)]', gap: '3' },
});

export const searchHelpKeyTarget = css({
  ml: '1.5',
  color: 'text.secondary',
  fontSize: 'xs',
});

export const searchStatus = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1',
  fontSize: 'sm',
  color: 'text.error',
});

export const searchProgress = css({
  flexShrink: 0,
  fontSize: 'xs',
  color: 'text.secondary',
});

export const errorNotice = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '2.5',
  py: '5',
  textAlign: 'center',
  fontSize: 'sm',
  color: 'text.secondary',
});

export const loadMoreContainer = css({
  display: 'flex',
  justifyContent: 'center',
  pt: '3.5',
});

export const loadMoreButton = css({
  px: '7',
});

export const loadMoreIcon = css({
  color: 'text.secondary',
});
