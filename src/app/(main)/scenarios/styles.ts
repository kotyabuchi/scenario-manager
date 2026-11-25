import { css } from '@/styled-system/css';

export const shell = css({
  containerType: 'inline-size',
  containerName: 'scenario-shell',
  display: 'flex',
  flex: '1',
  flexDirection: 'column',
  minWidth: '0',
  bg: 'bg.page',
});

export const grid = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: '6',
  width: 'full',
  minWidth: '0',
  overflowX: 'clip',
});

export const twoPaneGrid = css({
  // 左右余白48px + ペイン間24px + ペイン幅合計1000px。
  // 詳細表示中の左ペインはコンパクトな行一覧（ScenarioCompactPane）なので 280〜330px に抑え、残りを詳細へ。
  '@container scenario-shell (min-width: 1072px)': {
    gridTemplateColumns: 'minmax(280px, 330px) minmax(0, 1fr)',
    px: '6',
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
    // 余白はスクロール領域の内側に置く（詳細ペインの上下余白と揃える）
    py: '6',
    pr: '2',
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
  },
});

// 余白はスクロール領域の内側に置く（端のぼかしが中身にかかるようにする）
export const detailScrollViewport = css({
  px: '6',
  py: '6',
  '@container scenario-shell (min-width: 1072px)': {
    pl: '0',
    pr: '2',
  },
});
