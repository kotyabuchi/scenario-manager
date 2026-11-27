import { css, cx } from '@/styled-system/css';
import { underlineLabel } from '@/styles/interaction';

/**
 * ScenarioListPanel（シナリオ一覧）スタイル
 *
 * 広いとき: 左に常設の絞り込みパネル（幅 sizes.sidePanelWidth）、右に一覧パネル。
 * 狭いとき: 絞り込みパネルを隠し、一覧の見出し行の「絞り込み」ボタン（シート）に切り替える。
 * 判定はこのパネル自身の幅（コンテナクエリ）。2ペインに切り替わる幅（1072px）と揃える。
 * 面はモックの `.panel`（ページ背景に白を薄く重ねた面＋白の内側ヘアライン）。影は使わない。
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

// 一覧パネル（ScrollArea の外枠）。面は外枠に付け、中身だけをスクロールさせて端をぼかす。
// 広いときはパネルの中でスクロールし、狭いときはページ全体でスクロールさせる
export const panel = css({
  '--scroll-area-overflow-y': 'visible',
  minWidth: '0',
  bg: 'bg.panel',
  boxShadow: '[inset 0 0 0 1px token(colors.whiteA.50)]',
  borderRadius: '7',
  // スクロールした中身を角丸の外へはみ出させない
  overflow: 'hidden',
  '@container scenario-list (min-width: 1072px)': {
    '--scroll-area-overflow-y': 'auto',
    maxHeight: 'desktopContentHeight',
    // スクロール領域を角丸から離す（上下12px で角の曲線を避ける）。
    // 左右は、つまみの透明な余白と合わせて面の端からつまみまで 6px にする
    py: '3',
    px: '[calc(token(spacing.1.5) - token(sizes.scrollbarThumbInset))]',
  },
});

// 余白はスクロール領域の内側に置く（端のぼかしが中身にかかるようにする）。
// パネル内でスクロールするときは、外枠の余白＋左右のスクロールバー幅の空きと合わせて 28px になるよう減らす
export const panelViewport = css({
  p: { base: '3.5', md: '7' },
  '@container scenario-list (min-width: 1072px)': {
    // 外枠で差し引いたつまみの余白の分を足し、合計 28px を保つ
    px: '[calc(token(spacing.1.5) + token(sizes.scrollbarThumbInset))]',
    py: '4',
  },
});

export const panelBody = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '5',
});

// 見出し（シナリオ＋件数）・並び替え・（狭いとき）絞り込みボタン
export const header = css({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '2.5',
});

export const title = css({
  fontSize: 'md',
  fontWeight: 'semibold',
  letterSpacing: 'tight',
  color: 'text.title',
});

export const countBadge = css({
  px: '2',
  py: '0.5',
  borderRadius: '2',
  bg: 'bg.muted',
  fontSize: 'sm',
  fontWeight: 'semibold',
  color: 'text.title',
});

export const srOnly = css({ srOnly: true });

export const spacer = css({ flexGrow: '1' });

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
  borderRadius: '1',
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
  borderRadius: '1',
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
