import { css, cva, cx } from '@/styled-system/css';

// フィルターパネルのvariant
export const filterPanel = cva({
  base: {
    display: 'flex',
    flexDirection: 'column',
  },
  variants: {
    variant: {
      sidebar: {
        width: 'full',
        gap: '4',
      },
      bottomsheet: {
        width: 'full',
        gap: '5',
        padding: '0',
      },
      // PC の常設絞り込みパネル（モックの .panel 内: 縦並び gap 28px）
      panel: {
        width: 'full',
        gap: '7',
      },
    },
  },
  defaultVariants: {
    variant: 'sidebar',
  },
});

// プレイ人数/時間: コンテナ幅が広い時だけ横並び
export const rangeContainer = css({
  containerType: 'inline-size',
});

export const rangeGrid = css({
  display: 'grid',
  gap: '4',
  gridTemplateColumns: '1fr',
  '@container (min-width: 540px)': {
    gridTemplateColumns: 'repeat(2, 1fr)',
  },
  '& > *': { minWidth: '0' },
});

// フィルターセクション
export const filterSection = css({
  display: 'flex',
  flexDirection: 'column',
  width: 'full',
  gap: '3',
});

export const filterSection_label = css({
  fontSize: 'sm',
  fontWeight: 'semibold',
  color: 'text.body',
});

export const filterSection_content = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
});

// チップコンテナ
export const chipContainer = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '2',
});

// 選択可能チップ（モック準拠: 影なし・動かさない。ホバーは面を白に寄せる／選択中は深緑の塗り）
export const selectableChip = cva({
  base: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5',
    height: '8',
    paddingX: '3',
    borderRadius: '2.5',
    borderWidth: '1px',
    borderStyle: 'solid',
    fontSize: 'xs',
    fontWeight: 'medium',
    cursor: 'pointer',
    transitionProperty: '[background-color, border-color, color]',
    transitionDuration: 'fast',
    transitionTimingFunction: 'default',
    _focusVisible: {
      outline: 'focusRing',
      outlineOffset: '0.5',
    },
  },
  variants: {
    selected: {
      true: {
        bg: 'primary.default',
        borderColor: 'primary.default',
        color: 'primary.textOnPrimary',
        _hover: {
          bg: 'primary.hover',
          borderColor: 'primary.hover',
        },
      },
      false: {
        bg: 'card.bg',
        borderColor: 'border.paper',
        color: 'text.body',
        _hover: {
          bg: 'bg.cardHover',
          borderColor: 'border.paperStrong',
        },
      },
    },
  },
  defaultVariants: {
    selected: false,
  },
});

// 親 group のホバーでラベル下線を出すため group を付ける
export const selectableChipClassName = (selected: boolean) =>
  cx('group', selectableChip({ selected }));

// チップの×アイコン
export const chipRemoveIcon = css({
  opacity: '[0.8]',
});

// 「すべて表示」ボタン（未選択チップと同じ見た目に揃える）
export const showAllButton = css({
  display: 'flex',
  alignItems: 'center',
  gap: '1',
  height: '8',
  paddingX: '3',
  fontSize: 'xs',
  fontWeight: 'medium',
  color: 'text.body',
  bg: 'bg.sunken',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'transparent',
  borderRadius: '2.5',
  cursor: 'pointer',
  transitionProperty: '[background-color, border-color]',
  transitionDuration: 'fast',
  transitionTimingFunction: 'default',
  _hover: {
    bg: 'card.bg',
    borderColor: 'border.paper',
  },
  _focusVisible: {
    outline: 'focusRing',
    outlineOffset: '0.5',
  },
});

// クリアボタン
export const clearButton = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '1.5',
  paddingY: '2',
  fontSize: 'sm',
  fontWeight: 'normal',
  color: 'text.secondary',
  cursor: 'pointer',
  _hover: {
    color: 'text.title',
  },
});

// スライダーコンテナ
export const sliderContainer = css({
  paddingX: '1',
});

// ===== panel バリアント（PC の常設絞り込みパネル） =====

// 「条件」カード（カード面。影・境界線なしで、パネルとの明るさの差で分ける）
export const conditionSurface = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '4.5',
  p: '5',
  bg: 'card.bg',
  borderRadius: '6',
});

export const conditionTitle = css({
  fontSize: 'xs',
  fontWeight: 'semibold',
  color: 'text.body',
});

export const rangeField = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2.5',
});

// ラベル（左）と現在の範囲（右・太字）
export const rangeField_header = css({
  display: 'flex',
  alignItems: 'baseline',
  justifyContent: 'space-between',
  gap: '2',
});

export const rangeField_label = css({
  fontSize: 'xs',
  color: 'text.secondary',
});

export const rangeField_value = css({
  fontSize: 'md',
  fontWeight: 'semibold',
  color: 'text.title',
});

// システム・タグのチェックボックスの縦リスト
export const checkboxList = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5',
  minWidth: '0',
  m: '0',
  p: '0',
  border: 'none',
});

export const checkboxList_legend = css({
  p: '0',
  pb: '2.5',
  fontSize: 'md',
  fontWeight: 'medium',
  color: 'text.body',
});

// 行全体がラベル。ホバーで地を明るくし（bg.hover）、名前に下線を出す（group）
const checkboxRow = css({
  width: 'full',
  px: '2',
  py: '2',
  borderRadius: '2.5',
  transitionProperty: '[background-color]',
  transitionDuration: 'fast',
  transitionTimingFunction: 'default',
  _hover: { bg: 'bg.hover' },
});

export const checkboxRowClassName = cx('group', checkboxRow);

// 「他N件を表示／閉じる」
const checkboxListMoreButton = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
  width: 'full',
  px: '2',
  py: '2',
  borderRadius: '2.5',
  fontSize: 'xs',
  color: 'text.secondary',
  textAlign: 'left',
  cursor: 'pointer',
  transitionProperty: '[background-color]',
  transitionDuration: 'fast',
  transitionTimingFunction: 'default',
  _hover: { bg: 'bg.hover', color: 'text.body' },
  _focusVisible: {
    outline: 'focusRing',
    outlineOffset: '0.5',
  },
});

export const checkboxList_moreButtonClassName = cx(
  'group',
  checkboxListMoreButton,
);
