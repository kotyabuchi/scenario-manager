import { css } from '@/styled-system/css';

/** セクション面の共通スタイル。狭い画面では面を重ねず、余白と区切り線で構造を示す。 */
export const sectionSurface = css({
  bg: 'bg.card',
  // biome-ignore lint/plugin: 狭い画面で外枠を消すための 0。borderWidths に 0 がない
  borderWidth: { base: '[0]', md: 'hairline' },
  borderBottomWidth: {
    base: 'hairline',
    md: 'hairline',
  },
  borderStyle: 'solid',
  borderColor: 'border.paper',
  borderRadius: { base: 'square', md: '3xl' },
  p: { base: '0', md: '6' },
  pb: { base: '5', md: '6' },
});

/** ページ全体を囲む面は、狭い画面では余計な外枠をなくす。 */
export const pageSurface = css({
  bg: 'bg.card',
  // biome-ignore lint/plugin: 狭い画面で外枠を消すための 0。borderWidths に 0 がない
  borderWidth: { base: '[0]', md: 'hairline' },
  borderStyle: 'solid',
  borderColor: 'border.paper',
  borderRadius: { base: 'square', md: '3xl' },
  p: { base: '0', md: '4' },
});
