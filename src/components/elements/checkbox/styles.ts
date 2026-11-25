import { css, cva } from '@/styled-system/css';

/**
 * チェックボックスのルートスタイル
 */
export const checkboxRoot = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
  cursor: 'pointer',
  _disabled: {
    cursor: 'not-allowed',
    opacity: 'disabled',
  },
});

/**
 * チェックボックスのコントロール（ボックス）スタイル
 */
export const checkboxControl = cva({
  base: {
    width: '[20px]',
    height: '[20px]',
    borderRadius: '1.5',
    borderWidth: '1.5px',
    borderStyle: 'solid',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transitionProperty: 'common',
    transitionDuration: 'fast',
    transitionTimingFunction: 'ease-out',
    flexShrink: '0',
    _focusVisible: {
      outline: '[2px solid]',
      outlineColor: 'border.focus',
      outlineOffset: '[2px]',
    },
  },
  variants: {
    // グリーントーン: 影なし。チェック時は深緑の塗り、未チェックは白地に枠
    checked: {
      true: {
        backgroundColor: 'toggle.checkedBg',
        borderColor: 'toggle.checkedBg',
        color: 'primary.textOnPrimary',
      },
      false: {
        backgroundColor: 'toggle.uncheckedBg',
        borderColor: 'toggle.uncheckedBorder',
      },
    },
    disabled: {
      true: {
        backgroundColor: 'gray.200',
        opacity: 'disabled',
      },
    },
  },
  defaultVariants: {
    checked: false,
    disabled: false,
  },
});

/**
 * チェックボックスのラベルスタイル
 */
export const checkboxLabel = cva({
  base: {
    fontSize: '[14px]',
    userSelect: 'none',
  },
  variants: {
    disabled: {
      true: {
        color: 'gray.400',
      },
      false: {
        color: 'text.body',
      },
    },
  },
  defaultVariants: {
    disabled: false,
  },
});
