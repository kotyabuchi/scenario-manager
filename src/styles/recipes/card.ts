import { defineRecipe } from '@pandacss/dev';

/**
 * カードレシピ - 画面設計準拠
 */
export const card = defineRecipe({
  className: 'card',
  base: {
    display: 'flex',
    flexDirection: 'column',
    bg: 'card.bg',
    borderRadius: '2xl',
    overflow: 'hidden',
    transition: 'all {durations.fast} {easings.standardOut}',
    boxShadow: 'card.default',
  },
  variants: {
    /** 浮遊感のバリエーション */
    elevation: {
      // フラット: 影なし
      flat: {
        boxShadow: 'none',
      },
      // 標準（デフォルト）
      raised: {
        boxShadow: 'card.default',
      },
      // 強調
      elevated: {
        boxShadow: 'card.hover',
      },
    },
    /** インタラクティブ（ホバー可能） */
    interactive: {
      true: {
        cursor: 'pointer',
        _hover: {
          boxShadow: 'card.hover',
          transform: 'translateY(calc(-1 * {spacing.0.5}))',
        },
      },
    },
    /** パディング */
    padding: {
      none: { p: '0' },
      sm: { p: '3' },
      md: { p: '4' },
      lg: { p: '6' },
    },
  },
  defaultVariants: {
    elevation: 'raised',
    padding: 'lg',
  },
});
