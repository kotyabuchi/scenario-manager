import { css, cva } from '@/styled-system/css';

export const header = cva({
  base: {
    display: 'grid',
    gridTemplateColumns: { base: '[1fr]', md: '[minmax(0,1fr) auto]' },
    gap: '3',
    w: 'full',
  },
  variants: {
    variant: {
      compact: {
        alignItems: { base: 'stretch', md: 'center' },
        minH: '[56px]',
        px: { base: '4', md: '8' },
        py: '2',
        bg: 'white',
        shadow: 'subHeader.default',
      },
      stacked: { alignItems: 'start' },
    },
  },
});

export const header_left = cva({
  base: { minW: '0' },
  variants: {
    variant: {
      compact: { display: 'flex', alignItems: 'center', gap: '4' },
      stacked: { display: 'grid', justifyItems: 'start', gap: '2' },
    },
  },
});

export const header_title = cva({
  base: { fontWeight: 'bold' },
  variants: {
    variant: {
      compact: {
        fontSize: '[18px]',
        color: 'gray.800',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
      },
      stacked: {
        fontSize: '2xl',
        color: 'text.title',
        overflowWrap: 'anywhere',
      },
    },
  },
});

export const header_backLink = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '2',
  minH: '10',
  px: '3',
  rounded: 'xl',
  bg: 'bg.subtle',
  color: 'text.body',
  fontSize: 'sm',
  fontWeight: 'semibold',
  overflowWrap: 'anywhere',
  '& svg': { flexShrink: '0' },
  _hover: { textDecoration: 'underline' },
  _focusVisible: { outline: 'focusRing', outlineOffset: '[2px]' },
});

export const header_description = css({
  fontSize: 'sm',
  color: 'text.secondary',
});
