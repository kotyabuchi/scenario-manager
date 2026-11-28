import { css, cva, cx } from '@/styled-system/css';
import { underlineLabel } from '@/styles/interaction';
import { systemTint } from '@/styles/systemColor';

/**
 * ScenarioCompactPane スタイル（詳細を開いている間の左ペイン）
 *
 * モック scenario-detail.mock.html の左ペインに合わせる。
 * - 面: パネル（bg.panel＋白の内側ヘアライン）の中に、検索欄だけ surface（card.bg＋border.paper）
 * - 行: 透明地。ホバーで bg.hover、選択中は bg.card の面だけ（絞り込みの分類の選択と同じ見た目）
 * - 絞り込みパネルは左ペインの上に重ねる surface。影は使わない
 */

// ペイン全体。メイン領域の高さいっぱい（一覧の絞り込みパネルと同じ）に収め、
// 行一覧だけをスクロールさせる（重ねるパネルの基準にもなる）
export const root = css({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  height: 'desktopContentHeight',
  minHeight: 'md',
  minWidth: '0',
  bg: 'bg.panel',
  boxShadow: '[inset 0 0 0 1px token(colors.whiteA.50)]',
  borderRadius: '7',
  overflow: 'hidden',
});

export const head = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '3.5',
  // 行一覧（外枠＋スクロールバー幅の空き＋内側の余白＝22px）と左端をそろえる
  px: '5.5',
  pt: '4.5',
  pb: '3.5',
});

export const backLink = css({
  alignSelf: 'flex-start',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '2',
  px: '1.5',
  py: '2',
  borderRadius: 'md',
  fontSize: 'xs',
  color: 'text.body',
  textDecoration: 'none',
  _hover: { color: 'text.title' },
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
});

// 「シナリオ」見出しと絞り込みボタンの行。左右の端は検索欄とそろえる（独自の余白は持たない）
export const titleRow = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
});

export const title = css({
  fontSize: 'md',
  fontWeight: 'semibold',
  color: 'text.title',
  letterSpacing: '[-0.01em]',
});

export const countBadge = css({
  px: '2',
  py: '0.5',
  borderRadius: '2',
  bg: 'bg.muted',
  fontSize: 'xs',
  fontWeight: 'semibold',
  color: 'text.title',
});

export const spacer = css({ flexGrow: '1' });

// 補助ボタン（モックの .ghost）。開いている間は境界線を primary に
export const ghostButton = css({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '2',
  height: '9',
  px: '2.5',
  borderRadius: '2.5',
  bg: 'bg.sunken',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'transparent',
  fontSize: 'xs',
  color: 'text.body',
  cursor: 'pointer',
  transitionProperty: '[background-color, border-color]',
  transitionDuration: 'fast',
  transitionTimingFunction: 'default',
  _hover: { bg: 'card.bg', borderColor: 'border.paper' },
  _expanded: { bg: 'card.bg', borderColor: 'border.primary' },
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
});

export const iconButton = css({
  width: '9',
  px: '0',
});

export const filterCountBadge = css({
  minW: '4.5',
  px: '1.5',
  py: '0.5',
  borderRadius: '2',
  bg: 'primary.default',
  color: 'primary.textOnPrimary',
  fontSize: 'xs',
  fontWeight: 'semibold',
  textAlign: 'center',
});

export const srOnly = css({ srOnly: true });

// 適用中の条件チップ（モックの .chip）
export const chipList = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '1.5',
  px: '0.5',
});

export const chip = cva({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '1.5',
    minH: '8',
    py: '1',
    pl: '2',
    pr: '1.5',
    borderRadius: '2',
    bg: 'bg.sunken',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'border.paper',
    fontSize: 'xs',
    color: 'text.body',
    cursor: 'pointer',
    transitionProperty: '[background-color]',
    transitionDuration: 'fast',
    transitionTimingFunction: 'default',
    _hover: { bg: 'card.bg' },
    _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
  },
  variants: {
    isExcluded: {
      true: {
        bg: 'neutral.wash',
        borderColor: 'transparent',
        _hover: { bg: 'neutral.tint' },
      },
    },
  },
});

// 行一覧（ここだけスクロール）
// 行一覧（ScrollArea の外枠）。ペインの残りの高さに収め、超えた分をスクロールする。
// 面の右端からつまみまで 6px（つまみの透明な余白と合わせる）、下端は角丸の曲線を避けて12px 空ける
export const body = css({
  flex: '1',
  minHeight: '0',
  px: '[calc(token(spacing.1.5) - token(sizes.scrollbarThumbInset))]',
  pb: '3',
});

// 余白はスクロール領域の内側に置く（端のぼかしが中身にかかるようにする）。
// 左右は外枠で差し引いたつまみの余白の分だけ足し、外枠・スクロールバー幅の空きと合わせて 22px にする
export const bodyViewport = css({
  px: '[token(sizes.scrollbarThumbInset)]',
  pb: '3',
});

export const rowList = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1',
});

// シナリオ行（モックの .row）
export const row = cva({
  base: {
    display: 'flex',
    alignItems: 'center',
    gap: '2.5',
    p: '2',
    // 絞り込みの分類の行（RadioGroup の list）と同じ角丸
    borderRadius: '3.5',
    borderWidth: '1px',
    borderStyle: 'solid',
    textDecoration: 'none',
    transitionProperty: '[background-color, border-color]',
    transitionDuration: 'fast',
    transitionTimingFunction: 'default',
    _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
  },
  variants: {
    // 選択中は絞り込みの分類（RadioGroup の list）と同じく、カードの面だけで示す（境界線・斜線なし）
    selected: {
      true: {
        bg: 'bg.card',
        borderColor: 'transparent',
        color: 'text.title',
      },
      false: {
        bg: 'transparent',
        borderColor: 'transparent',
        color: 'text.body',
        _hover: { bg: 'bg.hover' },
      },
    },
  },
  defaultVariants: { selected: false },
});

// 淡いシステム色の地はパネルの地と見分けにくいので、白の縁取りで領域を示す
export const rowThumb = css({
  position: 'relative',
  flexShrink: '0',
  width: '10',
  height: '10',
  borderRadius: '3',
  borderWidth: '2px',
  borderStyle: 'solid',
  borderColor: 'bg.card',
  overflow: 'hidden',
});

/** 行のサムネイル。画像が無いときはシステムの色＋白の斜線が見える */
export const rowThumbWithTint = cx(rowThumb, systemTint);

export const rowThumbImage = css({
  objectFit: 'cover',
});

export const rowText = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1',
  minWidth: '0',
});

export const rowTitle = cva({
  base: {
    fontSize: 'sm',
    lineHeight: 'snug',
    lineClamp: 2,
  },
  variants: {
    selected: {
      true: { fontWeight: 'bold' },
      false: { fontWeight: 'medium' },
    },
  },
  defaultVariants: { selected: false },
});

export const rowSub = css({
  fontSize: 'xs',
  color: 'text.secondary',
  truncate: true,
});

export const skeletonRow = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2.5',
  p: '2',
});

export const empty = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '2.5',
  py: '9',
  textAlign: 'center',
  fontSize: 'xs',
  color: 'text.secondary',
});

export const loadMore = css({
  display: 'flex',
  justifyContent: 'center',
  pt: '2.5',
});

// ===== 重ねて開く絞り込みパネル =====

export const dialogPositioner = css({
  position: 'absolute',
  inset: '0',
  zIndex: '[2]',
});

export const dialogContent = css({
  display: 'flex',
  flexDirection: 'column',
  height: 'full',
  bg: 'card.bg',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.paper',
  borderRadius: '7',
  overflow: 'hidden',
  outline: 'none',
});

export const dialogHeader = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
  pt: '4.5',
  pb: '3',
  pl: '5',
  pr: '4.5',
});

export const dialogTitle = css({
  fontSize: 'md',
  fontWeight: 'semibold',
  color: 'text.title',
});

// 絞り込みダイアログの本文（ScrollArea の外枠）
export const dialogBody = css({
  flex: '1',
  minHeight: '0',
});

export const dialogBodyViewport = css({
  px: '4.5',
  pt: '1',
  pb: '4.5',
});

export const dialogFeedback = css({
  px: '4.5',
});

// フッターは同じ面の中の区切りなので border（styling-rules: 同一 elevation の境界）
export const dialogFooter = css({
  display: 'flex',
  gap: '2',
  px: '4.5',
  pt: '3.5',
  pb: '4.5',
  borderTopWidth: '1px',
  borderTopStyle: 'solid',
  borderTopColor: 'border.paper',
});

export const applyButton = css({
  flexGrow: '1',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: '10',
  px: '3.5',
  borderRadius: '3',
  border: 'none',
  bg: 'primary.default',
  color: 'primary.textOnPrimary',
  fontSize: 'xs',
  fontWeight: 'semibold',
  cursor: 'pointer',
  transitionProperty: '[background-color]',
  transitionDuration: 'fast',
  transitionTimingFunction: 'default',
  _hover: { bg: 'primary.hover' },
  _active: { bg: 'primary.active' },
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
});

export const resetButton = css({
  height: '10',
});

// ===== クラス合成（親 group のホバーでラベル下線を出すため group を付ける） =====

export const backLinkClassName = cx('group', backLink);

export const filterTriggerClassName = cx('group', ghostButton);

export const closeButtonClassName = cx(ghostButton, iconButton);

export const resetButtonClassName = cx('group', ghostButton, resetButton);

export const applyButtonClassName = cx('group', applyButton);

export const rowClassName = (selected: boolean) =>
  cx('group', row({ selected }));

// 選択中のタイトルは下線を出さない
export const rowTitleClassName = (selected: boolean) =>
  cx(rowTitle({ selected }), !selected && underlineLabel);
