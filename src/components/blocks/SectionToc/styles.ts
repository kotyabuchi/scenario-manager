import { css, cva, cx } from '@/styled-system/css';
import { hatchSelected } from '@/styles/interaction';

/**
 * SectionToc（目次）スタイル
 *
 * タブではなくアンカーリンクの一覧。縦（PC右固定向け）と横（狭幅の上部固定向け）。
 */
export const nav = cva({
  base: {
    display: 'flex',
  },
  variants: {
    orientation: {
      vertical: {
        flexDirection: 'column',
        gap: '1',
      },
      horizontal: {
        flexDirection: 'row',
        gap: '1',
        p: '1',
        minW: '0',
        overflowX: 'auto',
        // スクロールバーは控えめに
        // biome-ignore lint/plugin: 横スクロールバーを細くする thin が Panda の scrollbarWidth の型にない
        scrollbarWidth: '[thin]',
      },
    },
  },
  defaultVariants: { orientation: 'vertical' },
});

const item = cva({
  base: {
    position: 'relative',
    isolation: 'isolate',
    textDecoration: 'none',
    fontSize: 'xs',
    color: 'text.body',
    whiteSpace: 'nowrap',
    borderWidth: 'hairline',
    borderStyle: 'solid',
    borderColor: 'transparent',
    borderRadius: 'lg-plus',
    bg: 'transparent',
    transitionProperty: '[background-color, border-color]',
    transitionDuration: 'fast',
    transitionTimingFunction: 'default',
    // ホバー: 背景だけを変える（要素は動かさない）。ラベルの下線は underlineLabel 側
    _hover: {
      bg: 'bg.hover',
    },
    _focusVisible: {
      outline: 'focusRing',
      outlineOffset: '0.5',
    },
  },
  variants: {
    orientation: {
      vertical: { display: 'block', px: '3', py: '2' },
      horizontal: { px: '2.5', py: '2', flexShrink: '0' },
    },
    active: {
      // 選択中: 明るい面＋境界線（斜線は hatchSelected をコンポーネント側で重ねる）
      true: {
        bg: 'bg.card',
        borderColor: 'border.paper',
        color: 'text.title',
        fontWeight: 'semibold',
        _hover: { bg: 'bg.card' },
      },
      false: {},
    },
  },
  defaultVariants: { orientation: 'vertical', active: false },
});

// 目次リンク本体のクラス。親 group（ラベル下線用）と、選択中だけの斜線を合成する
export const itemClassName = (props: {
  orientation: 'vertical' | 'horizontal';
  active: boolean;
}) => cx('group', item(props), props.active && hatchSelected);

// 選択中のラベルは下線を出さない（underlineLabel の代わりに使う）
export const itemLabelActive = css({
  textDecoration: 'none',
});

export const rowItem = cx(
  'group',
  css({
    display: 'flex',
    alignItems: 'center',
    width: 'full',
    minH: '11',
    px: '3.5',
    py: '1.5',
    borderRadius: 'xl-plus',
    fontSize: 'sm',
    color: 'text.body',
    textDecoration: 'none',
    bg: 'transparent',
    _hover: { bg: 'bg.hover' },
    _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
    '&[aria-current="location"]': {
      bg: 'bg.card',
      color: 'text.title',
      fontWeight: 'semibold',
      _hover: { bg: 'bg.card' },
    },
  }),
);

export const surfaceNav = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  rowGap: '1',
  columnGap: '4.5',
  minW: '0',
  p: '2.5',
  borderWidth: 'hairline',
  borderStyle: 'solid',
  borderColor: 'lightGreen.border',
  borderRadius: 'lg',
  bg: 'lightGreen.bg',
});
export const surfaceItem = cva({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    minH: '8',
    fontSize: 'xs',
    color: 'primary.text',
    textDecoration: 'underline',
    textUnderlineOffset: '4px',
    _hover: { color: 'primary.hover' },
    _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
  },
  variants: {
    active: {
      true: { fontWeight: 'semibold', textDecorationThickness: '2px' },
      false: {},
    },
  },
});
