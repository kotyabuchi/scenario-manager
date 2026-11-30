import { selectAnatomy } from '@ark-ui/react/select';
import { defineSlotRecipe } from '@pandacss/dev';

/**
 * Select スロットレシピ - 画面設計準拠
 */
export const select = defineSlotRecipe({
  className: 'select',
  slots: selectAnatomy.keys(),
  base: {
    root: {
      display: 'flex',
      flexDirection: 'column',
      gap: '1',
      w: 'full',
    },
    trigger: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      w: 'full',
      h: '11',
      px: '3',
      gap: '2',
      border: 'none',
      borderRadius: 'lg',
      color: 'input.text',
      fontSize: 'sm',
      fontFamily: 'body',
      cursor: 'pointer',
      transition: 'all {durations.fast} {easings.standardOut}',
      _focusVisible: {
        outlineWidth: 'thin',
        outlineStyle: 'solid',
        outlineColor: 'input.focusBorder',
      },
      _disabled: {
        opacity: 'disabled',
        cursor: 'not-allowed',
      },
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      '& [data-placeholder]': {
        color: 'input.placeholder',
      },
      // 先頭アイコン（prefix）
      '& [data-prefix]': {
        display: 'inline-flex',
        flexShrink: 0,
        color: 'icon.muted',
      },
    },
    valueText: {
      // prefix があっても値を左詰めで indicator を右端に保つ
      flex: '1 1 auto',
      textAlign: 'left',
      overflow: 'hidden',
      whiteSpace: 'nowrap',
      textOverflow: 'ellipsis',
      minW: '0',
    },
    indicator: {
      color: 'icon.muted',
      transition: 'transform {durations.fast} {easings.standardOut}',
      '[data-state=open] &': {
        transform: 'rotate(180deg)',
      },
    },
    positioner: {},
    content: {
      display: 'flex',
      flexDirection: 'column',
      zIndex: 'dropdown',
      bg: 'white',
      borderRadius: 'lg',
      boxShadow: 'menu.default',
      p: '1',
      gap: '0',
      outline: 'none',
      maxH: 'popoverMaxHeight',
      overflowY: 'auto',
      _hidden: {
        display: 'none',
      },
    },
    item: {
      display: 'flex',
      alignItems: 'center',
      px: '3',
      py: '2',
      gap: '2',
      fontSize: 'sm',
      color: 'menu.itemText',
      cursor: 'pointer',
      borderRadius: 'sm',
      transition: 'background-color {durations.faster} {easings.standardOut}',
      _hover: {
        bg: 'primary.subtleHover',
      },
      _highlighted: {
        bg: 'primary.subtleHover',
      },
      _selected: {
        bg: 'primary.subtle',
        color: 'primary.text',
        fontWeight: 'medium',
      },
      _disabled: {
        opacity: 'disabled',
        cursor: 'not-allowed',
        _hover: {
          bg: 'transparent',
        },
      },
      // マルチセレクト: チェックアイコン表示切替
      '& [data-icon=unchecked]': {
        display: 'inline-flex',
        color: 'menu.itemText',
      },
      '& [data-icon=checked]': {
        display: 'none',
      },
      '&[data-state=checked] [data-icon=unchecked]': {
        display: 'none',
      },
      '&[data-state=checked] [data-icon=checked]': {
        display: 'inline-flex',
        color: 'primary.text',
      },
      // マルチセレクト: 連続選択グルーピング（角丸除去）
      '[data-multiple] &[data-state=checked]:has(+ [data-state=checked])': {
        borderBottomLeftRadius: 'square',
        borderBottomRightRadius: 'square',
      },
      '[data-multiple] [data-state=checked] + &[data-state=checked]': {
        borderTopLeftRadius: 'square',
        borderTopRightRadius: 'square',
      },
    },
    itemIndicator: {
      color: 'primary.text',
    },
    itemGroup: {
      py: '1',
    },
    itemGroupLabel: {
      px: '3',
      py: '1',
      fontSize: 'xs',
      fontWeight: 'semibold',
      color: 'text.secondary',
      textTransform: 'uppercase',
      letterSpacing: 'wider',
    },
  },
  variants: {
    variant: {
      form: {
        trigger: {
          bg: 'input.bg',
          _hover: {
            bg: 'gray.200',
          },
          _disabled: {
            bg: 'input.bgDisabled',
          },
        },
      },
      minimal: {
        trigger: {
          bg: 'white',
          boxShadow: 'sm',
          _hover: {
            bg: 'gray.50',
          },
          _disabled: {
            bg: 'gray.100',
          },
        },
      },
      // 背景なし。ラベル的に馴染ませたい箇所（並び替え等）向け
      ghost: {
        trigger: {
          bg: 'transparent',
          _hover: {
            bg: 'gray.100',
          },
          _disabled: {
            bg: 'transparent',
          },
        },
      },
    },
  },
  defaultVariants: {
    variant: 'form',
  },
});
