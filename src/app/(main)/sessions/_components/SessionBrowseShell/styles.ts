import { detailPaneVisible as sharedDetailPaneVisible } from '@/components/blocks/TwoPaneLayout/styles';
import { css, cx } from '@/styled-system/css';

// ペイン単位でスクロールさせる（2ペイン時の左右・一覧単独時の一覧）
export const scrollingListPane = css({
  '@container two-pane-shell (min-width: 1072px)': {
    // トラックはメイン領域の下端まで伸ばす。
    maxHeight: 'desktopContentHeight',
    overflowY: 'auto',
    overscrollBehaviorY: 'contain',
  },
});

export const detailPaneVisible = cx(
  sharedDetailPaneVisible,
  css({
    px: '6',
    py: '6',
    '@container two-pane-shell (min-width: 1072px)': {
      pl: '0',
      pr: '2',
    },
  }),
  css({
    // モバイル・タブレットではグローバルヘッダー分を除き、固定ナビより上に操作を収める。
    maxHeight: {
      base: '[calc(100dvh - token(sizes.14))]',
      md: '[calc(100dvh - token(sizes.16))]',
      lg: 'desktopContentHeight',
    },
    overflowY: 'auto',
    overscrollBehaviorY: 'contain',
  }),
);

export {
  detailPane,
  detailPaneHidden,
  detailPaneSlideIn,
  grid,
  listPane,
  listPaneWithDetail,
  shell,
  twoPaneGrid,
} from '@/components/blocks/TwoPaneLayout/styles';

/** 一覧のみの表示でもサンプルと同じ左右の余白を保つ。 */
export const singleListPane = css({ px: { base: '3', md: '6' } });
