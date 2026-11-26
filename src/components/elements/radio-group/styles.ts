import { css, cva } from '@/styled-system/css';

/**
 * RadioGroup スタイル定義
 *
 * variant:
 * - chip: チップ風のラジオボタン（丸の印つき。シナリオ登録画面など）
 * - list: 幅いっぱいの行を縦に並べる一覧（丸の印なし。絞り込みの分類など）。
 *   選択中はカードの面だけで示し（境界線なし）、ホバーは白を重ねて名前に下線を出す（モック scenario-list.mock.html の .cat を元にした）
 */

export const radioGroup_root = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1',
});

export const radioGroup_items = cva({
  base: {
    display: 'flex',
  },
  variants: {
    variant: {
      chip: { flexWrap: 'wrap', gap: '3' },
      list: { flexDirection: 'column', gap: '1' },
    },
  },
  defaultVariants: { variant: 'chip' },
});

export const radioGroup_item = cva({
  base: {
    display: 'flex',
    alignItems: 'center',
    gap: '2',
    cursor: 'pointer',
    fontSize: '[14px]',
    transitionProperty: 'common',
    transitionDuration: 'fast',
    transitionTimingFunction: 'ease-out',
    '&:has(input:focus-visible)': {
      outline: 'focusRing',
      outlineOffset: '0.5',
    },
    _disabled: {
      opacity: 'disabled',
      cursor: 'not-allowed',
    },
  },
  variants: {
    variant: {
      chip: {
        color: 'text.body',
        px: '3',
        py: '2',
        borderRadius: 'lg',
        bg: 'toggle.uncheckedBg',
        boxShadow: 'input.default',
        _hover: {
          bg: 'primary.subtleHover',
          transform: '[translateY(-1px)]',
        },
        _checked: {
          bg: 'primary.subtle',
          color: 'primary.text',
          fontWeight: 'medium',
        },
        _disabled: {
          _hover: {
            bg: 'toggle.uncheckedBg',
            transform: 'none',
          },
        },
      },
      list: {
        width: 'full',
        // 件数の札の有無で行の高さが変わらないよう、高さをそろえる
        minH: '11',
        gap: '3',
        px: '3.5',
        py: '1.5',
        borderRadius: '3.5',
        color: 'text.title',
        bg: 'transparent',
        border: 'none',
        // ホバーでは動かさず、地と下線だけを変える
        _hover: { bg: 'bg.hover' },
        // 選択中はカードの面だけで示す（境界線は付けない）
        _checked: {
          bg: 'bg.card',
          _hover: { bg: 'bg.card' },
        },
      },
    },
  },
  defaultVariants: { variant: 'chip' },
});

export const radioGroup_itemControl = cva({
  base: {
    w: '4',
    h: '4',
    borderRadius: 'full',
    border: '[2px solid]',
    borderColor: 'text.placeholder',
    transitionProperty: 'common',
    transitionDuration: 'fast',
    transitionTimingFunction: 'ease-out',
    position: 'relative',
    flexShrink: '0',
    _before: {
      content: '""',
      position: 'absolute',
      top: '[50%]',
      left: '[50%]',
      transform: '[translate(-50%, -50%) scale(0)]',
      w: '2',
      h: '2',
      borderRadius: 'full',
      bg: 'primary.text',
      transitionProperty: 'common',
      transitionDuration: 'fast',
      transitionTimingFunction: 'ease-out',
    },
    _checked: {
      borderColor: 'primary.text',
      _before: {
        transform: '[translate(-50%, -50%) scale(1)]',
      },
    },
  },
  variants: {
    variant: {
      chip: {},
      // 一覧では丸の印を出さない（選択は行の面で示す）。本物のラジオは隠し入力に残る
      list: { display: 'none' },
    },
  },
  defaultVariants: { variant: 'chip' },
});

export const radioGroup_itemText = cva({
  base: {
    userSelect: 'none',
  },
  variants: {
    variant: {
      chip: {},
      list: { flexGrow: '1' },
    },
  },
  defaultVariants: { variant: 'chip' },
});

// 件数の札（一覧の見出しの件数バッジと同じ見た目）
export const radioGroup_count = css({
  flexShrink: '0',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minW: '7',
  h: '6',
  px: '2',
  borderRadius: '2',
  bg: 'bg.muted',
  fontSize: 'sm',
  fontWeight: 'semibold',
  color: 'text.title',
  textAlign: 'center',
});

export const radioGroup_srOnly = css({ srOnly: true });
