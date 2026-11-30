import { css, cva } from '@/styled-system/css';

/** Badge と Tag の角丸ラベル。 */
export const pill = cva({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '1',
    fontWeight: 'semibold',
    fontFamily: 'body',
    border: 'none',
    cursor: 'default',
    userSelect: 'none',
    whiteSpace: 'nowrap',
    transitionProperty: 'common',
    transitionDuration: 'fast',
    transitionTimingFunction: 'ease-out',
  },
  variants: {
    tone: {
      gray: { bg: 'gray.100', color: 'gray.700' },
      green: { bg: 'primary.100', color: 'primary.800' },
      pink: { bg: 'pink.100', color: 'pink.700' },
      orange: { bg: 'orange.100', color: 'orange.800' },
      red: { bg: 'red.100', color: 'red.800' },
      purple: { bg: 'purple.100', color: 'purple.800' },
      muted: { bg: 'bg.muted', color: 'text.title' },
      neutralSubtle: { bg: 'bg.subtle', color: 'text.body' },
      // データ駆動の動的色（CSS変数で注入。Tag コンポーネントが使用）
      custom: {
        bg: '[var(--pill-bg, token(colors.gray.100))]',
        color: '[var(--pill-text, token(colors.gray.700))]',
      },
    },
    size: {
      xs: {
        px: '2',
        py: '0.5',
        borderRadius: 'badge.role',
        fontSize: 'xs',
        cursor: 'inherit',
        userSelect: 'auto',
      },
      sm: {
        px: 'badge.count',
        py: '0.5',
        borderRadius: 'lg',
        fontSize: 'sm',
      },
      md: {
        px: 'badge.status',
        py: '1',
        borderRadius: 'lg-plus',
        fontSize: 'xs',
      },
    },
  },
  defaultVariants: {
    tone: 'gray',
    size: 'md',
  },
});

/**
 * Pill のステータスドット
 */
export const pillDot = cva({
  base: {
    width: '1.5',
    height: '1.5',
    mx: '0.5',
    borderRadius: 'full',
    flexShrink: '0',
  },
  variants: {
    tone: {
      gray: { backgroundColor: 'gray.500' },
      green: { backgroundColor: 'primary.500' },
      pink: { backgroundColor: 'pink.500' },
      orange: { backgroundColor: 'orange.500' },
      red: { backgroundColor: 'red.500' },
      purple: { backgroundColor: 'purple.500' },
      muted: { backgroundColor: 'text.title' },
      neutralSubtle: { backgroundColor: 'text.body' },
      custom: {
        backgroundColor:
          '[var(--pill-dot, var(--pill-text, token(colors.gray.500)))]',
      },
    },
  },
  defaultVariants: {
    tone: 'gray',
  },
});

/**
 * ラベルのスタイル
 * ハーフレディングを刈り取り、ドットと光学的に上下中央を揃える
 */
export const pillLabel = css({
  textTrim: true,
});
