import { css, cva, cx } from '@/styled-system/css';

// 一覧の無名の @container は、呼び出し側で最も近いサイズコンテナの幅を参照する。
const desktopList = '@container (min-width: 1072px)';

// PandaCSS が静的抽出できるよう、詳細のクエリキーはリテラルで書く。
// 画像の sizes に使う定数は、下記のコンテナクエリと同じ 920px にそろえる。
export const DETAIL_PANEL_MIN_WIDTH = '920px';

// スマホでページ全体を占める面（一覧・詳細）は、地・線・角丸を外して余白を重ねない。
// 同じファイル内の定数なので PandaCSS の静的抽出で追える。
const phoneFlatSurface = {
  bg: 'transparent',
  // biome-ignore lint/plugin: 影を解除する none が Panda の shadows トークンにない
  boxShadow: '[none]',
  borderRadius: 'square',
} as const;

export const surface = cva({
  base: {
    display: 'flex',
    flexDirection: 'column',
    minWidth: '0',
    minHeight: '0',
    bg: 'bg.panel',
    // biome-ignore lint/plugin: パネルの内側を border.panel の 1px の線で囲む影トークンがない
    boxShadow: '[inset 0 0 0 1px token(colors.border.panel)]',
    borderRadius: '3xl-plus',
    overflow: 'hidden',
  },
  variants: {
    layout: {
      filter: {},
      list: {
        '--scroll-area-overflow-y': 'visible',
        // スマホではページ全体が一覧なので、面で囲まずページの地に直接並べる
        mdDown: phoneFlatSurface,
        [desktopList]: {
          '--scroll-area-overflow-y': 'auto',
          maxHeight: 'desktopContentHeight',
        },
      },
      compact: {
        position: 'relative',
        height: 'desktopContentHeight',
        minHeight: 'md',
      },
      // 詳細は外側の ScrollArea を使う。clip で角丸を保ちつつ目次の sticky を効かせる。
      detail: {
        containerType: 'inline-size',
        containerName: 'browse-panel-detail',
        overflow: 'clip',
        mdDown: phoneFlatSurface,
      },
    },
  },
});

const scrollbarInset =
  '[calc(token(spacing.1.5) - token(sizes.scrollbarThumbInset))]';
const panelInset =
  '[calc(token(spacing.0.5) + token(sizes.scrollbarThumbInset))]';

export const scrollArea = cva({
  base: { flex: '1', minHeight: '0' },
  variants: {
    layout: {
      filter: { px: scrollbarInset, py: '3' },
      list: { [desktopList]: { px: scrollbarInset, py: '3' } },
      compact: { px: scrollbarInset, pb: '3' },
    },
  },
});

export const viewport = cva({
  variants: {
    layout: {
      // 左右は外枠 3px、スクロールバーの空き 16px、内側 5px で 24px。
      // 上下は外枠 12px、内側 16px で 28px。
      filter: { px: panelInset, py: '4' },
      list: {
        px: '6',
        py: '7',
        // 面を外したスマホでは、左右の余白はページの外枠に任せる
        mdDown: { px: '0', py: '0' },
        [desktopList]: { px: panelInset, py: '4' },
      },
      compact: { px: 'var(--sizes-scrollbar-thumb-inset)', pb: '3' },
    },
  },
});

export const fixedHeader = css({ px: '5.5', pt: '4.5', pb: '3.5' });

const detailPadding = css({
  p: '4',
  mdDown: { px: '0', py: '0' },
  '@container browse-panel-detail (min-width: 920px)': { p: '10' },
});

const detailLayout = cva({
  variants: {
    layout: {
      withToc: {
        display: 'flex',
        flexDirection: 'column',
        gap: '4',
        // 狭いときは目次ボタンを、広いときは右列を表示する。
        '& > [data-browse-panel-detail-aside]': { display: 'none' },
        '@container browse-panel-detail (min-width: 920px)': {
          display: 'grid',
          gridTemplateColumns: '[minmax(0, 1fr) 280px]',
          alignItems: 'start',
          gap: '12',
          '& > [data-browse-panel-detail-aside]': { display: 'flex' },
          '& > [data-browse-panel-detail-toc]': { display: 'none' },
          '& > article > section': { scrollMarginTop: '10' },
        },
      },
      withIntro: {
        '& > article': { display: 'grid', gap: '6' },
        '@container browse-panel-detail (min-width: 920px)': {
          '& > article': {
            gridTemplateColumns: '[minmax(0, 1fr) 380px]',
            gridTemplateRows: 'auto 1fr',
            alignItems: 'start',
            gap: '7',
          },
          '& > article > aside, & > article > [data-browse-panel-detail-aside]':
            {
              gridColumn: '2',
              gridRow: '1 / span 2',
              position: 'sticky',
              top: '4',
            },
          '& > article > [data-browse-panel-detail-body]': {
            gridColumn: '1',
            gridRow: '2',
          },
        },
      },
    },
  },
});

export const detailContent = (options?: Parameters<typeof detailLayout>[0]) =>
  cx(detailPadding, detailLayout(options));

export const headingRow = cva({
  base: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '2.5',
  },
  variants: {
    layout: {
      filter: {},
      // 背の高い並び替えや作成ボタンがあっても、見出しの上端を面から 28px にそろえる。
      list: { alignItems: 'start' },
      compact: { gap: '2', flexWrap: 'nowrap' },
      detail: {},
    },
  },
});

export const heading = cva({
  base: {
    fontSize: 'md',
    fontWeight: 'semibold',
    letterSpacing: 'tight',
    color: 'text.title',
    overflowWrap: 'anywhere',
  },
  variants: {
    layout: {
      filter: {},
      list: {},
      compact: { letterSpacing: 'slightlyTight' },
      detail: {
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '2.5',
        fontSize: 'lg',
      },
    },
  },
});

export const actionSpacer = css({ flexGrow: '1' });

export const headingWithDescription = css({ minWidth: '0' });

export const description = css({
  fontSize: 'sm',
  color: 'text.secondary',
  mt: '1',
});
