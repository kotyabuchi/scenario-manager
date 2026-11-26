import { css, cx } from '@/styled-system/css';

/**
 * ScenarioFilters（PC の常設「絞り込み」パネル）スタイル
 *
 * モックの `.panel`（ページ背景に白を薄く重ねた面＋白の内側ヘアライン、影なし）。
 * 角丸 32、padding 32/24、中身は縦並び gap 20。
 * 面は外側（panel）に付け、中身（body）だけを列の高さの中でスクロールさせて端をぼかす。
 */
export const panel = css({
  display: 'flex',
  flexDirection: 'column',
  minWidth: '0',
  // 列（親）の高さの上限まで縮み、超えた分を中でスクロールさせる
  minHeight: '0',
  bg: 'bg.panel',
  boxShadow: '[inset 0 0 0 1px token(colors.whiteA.50)]',
  borderRadius: '7',
  // スクロールした中身を角丸の外へはみ出させない
  overflow: 'hidden',
});

// スクロール領域を角丸から離す（上下12px で角の曲線を避ける）。
// 左右は、つまみの透明な余白と合わせて面の端からつまみまで 6px にする
export const scrollArea = css({
  flex: '1',
  py: '3',
  px: '[calc(token(spacing.1.5) - token(sizes.scrollbarThumbInset))]',
});

// 余白はスクロール領域の内側に置く（端のぼかしが中身にかかるようにする）。
// 外枠の余白＋左右のスクロールバー幅の空きと合わせ、左右 24px・上下 28px にする
export const body = css({
  // 外枠で差し引いたつまみの余白の分を足す
  px: '[calc(token(spacing.0.5) + token(sizes.scrollbarThumbInset))]',
  py: '4',
});

// 見出し「絞り込み」と中身の縦並び。見出しの下の余白 20px
export const stack = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '5',
});

export const header = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '2.5',
});

export const title = css({
  fontSize: 'md',
  fontWeight: 'semibold',
  letterSpacing: 'tight',
  color: 'text.title',
});

const clearButton = css({
  flexShrink: '0',
  minH: '8',
  px: '2',
  py: '1',
  borderRadius: '2',
  fontSize: 'xs',
  color: 'text.secondary',
  cursor: 'pointer',
  transitionProperty: '[background-color, color]',
  transitionDuration: 'fast',
  transitionTimingFunction: 'default',
  _hover: { bg: 'bg.hover', color: 'text.body' },
  _focusVisible: {
    outline: 'focusRing',
    outlineOffset: '0.5',
  },
});

export const clearButtonClassName = cx('group', clearButton);

// ===== ScenarioFilterSheet（狭い幅の「絞り込み」ボタン） =====

// モックの補助ボタン（.ghost）: 一段沈んだ地、ホバーでカード面＋境界線
const sheetTrigger = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '2',
  height: '9',
  px: '3.5',
  bg: 'bg.sunken',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'transparent',
  borderRadius: '3',
  fontSize: 'xs',
  color: 'text.body',
  cursor: 'pointer',
  transitionProperty: '[background-color, border-color]',
  transitionDuration: 'fast',
  transitionTimingFunction: 'default',
  _hover: { bg: 'card.bg', borderColor: 'border.paper' },
  _focusVisible: {
    outline: 'focusRing',
    outlineOffset: '0.5',
  },
});

export const sheetTriggerClassName = cx('group', sheetTrigger);

export const sheetTriggerBadge = css({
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
