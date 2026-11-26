import { css } from '@/styled-system/css';

export const shell = css({
  containerType: 'inline-size',
  containerName: 'scenario-shell',
  display: 'flex',
  flex: '1',
  flexDirection: 'column',
  minWidth: '0',
  bg: 'bg.page',
  // 詳細のスライドインで横にはみ出した分を切り取る
  overflowX: 'clip',
  // PC はアプリ外枠の余白の上へスクロールバー幅だけ箱を広げる。詳細のスクロールバーを
  // 列の外（右）に置いても切り取られない。中身の幅は padding で元に戻すので、
  // コンテナクエリ（中身の幅で判定）の結果は変わらない
  lg: {
    mx: '[calc(token(sizes.scrollbar) * -1)]',
    px: '[token(sizes.scrollbar)]',
  },
});

export const grid = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: '6',
  width: 'full',
  minWidth: '0',
});

export const twoPaneGrid = css({
  // 一覧（ScenarioListPanel の layout）と同じ列幅・間隔にし、外周の余白は取らない。
  // 一覧と詳細を行き来しても、左の列と右の面の位置が変わらない
  '@container scenario-shell (min-width: 1072px)': {
    gridTemplateColumns: 'token(sizes.sidePanelWidth) minmax(0, 1fr)',
    gap: '5',
  },
});

export const listPane = css({
  position: 'relative',
  minWidth: '0',
});

// 一覧単独表示。PC（lg 以上）はアプリ外枠の余白の内側にパネルをそのまま置くので余白なし。
// それより狭い画面は外枠に余白がないため、パネルの周りに余白を取る。
export const singleListPane = css({
  p: '6',
  lg: { p: '0' },
});

export const listPaneWithDetail = css({
  display: 'none',
  '@container scenario-shell (min-width: 1072px)': {
    display: 'block',
  },
});

export const narrowOnlyToc = css({
  display: 'block',
  mb: '4',
  '@container scenario-shell (min-width: 1072px)': {
    display: 'none',
  },
});

export const detailPane = css({
  position: 'relative',
  minWidth: '0',
});

export const detailPaneHidden = css({
  display: 'none',
});

export const detailPaneVisible = css({
  display: 'block',
  '@container scenario-shell (min-width: 1072px)': {
    animation:
      '[slideInFromRight var(--durations-slowest) var(--easings-ease-in-out-cubic) both]',
  },
});

// 詳細のスクロール領域。2ペインのときだけペイン内でスクロールし、
// 狭い画面ではページ全体でスクロールさせる（目次の sticky をページに対して効かせる）
export const detailScrollArea = css({
  '--scroll-area-overflow-y': 'visible',
  '@container scenario-shell (min-width: 1072px)': {
    '--scroll-area-overflow-y': 'auto',
    maxHeight: 'desktopContentHeight',
    // ScrollArea は左右にスクロールバー幅の空きを取る。その空きを列の外（左はペイン間の間隔、
    // 右はアプリ外枠の余白）へはみ出させ、詳細の面を列の端までそろえる
    mx: '[calc(token(sizes.scrollbar) * -1)]',
  },
});

// 狭い画面ではページ全体でスクロールするので、外周の余白をここで取る。広い画面は余白なし（一覧と揃える）
export const detailScrollViewport = css({
  px: '6',
  py: '6',
  '@container scenario-shell (min-width: 1072px)': {
    px: '0',
    py: '0',
  },
});
