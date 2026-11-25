import { css } from '@/styled-system/css';

/** セクション面の共通スタイル。狭い画面では面を重ねず、余白と区切り線で構造を示す。 */
export const sectionSurface = css({
  bg: 'card.bg',
  borderWidth: { base: '0', md: '1px' },
  borderBottomWidth: { base: '1px', md: '1px' },
  borderStyle: 'solid',
  borderColor: 'lightGreen.border',
  borderRadius: { base: '0', md: '2xl' },
  shadow: { base: '[none]', md: 'card.default' },
  p: { base: '0', md: '6' },
  pb: { base: '5', md: '6' },
});

/** ページ全体を囲む面は、狭い画面では余計な外枠をなくす。 */
export const pageSurface = css({
  bg: 'card.bg',
  borderWidth: { base: '0', md: '1px' },
  borderStyle: 'solid',
  borderColor: 'lightGreen.border',
  borderRadius: { base: '0', md: '2xl' },
  shadow: { base: '[none]', md: 'card.default' },
  p: { base: '0', md: '4' },
});
