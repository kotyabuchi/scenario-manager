import { css } from '@/styled-system/css';

/** セッション作成フォームのセクション面。狭い画面では下の区切り線だけを使う。 */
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

/** パネルの上のセクション面。狭い画面では下の区切り線だけを使う。 */
export const panelSectionSurface = css({
  bg: 'bg.card',
  borderRadius: { base: 'square', md: '3xl' },
  p: {
    base: '0',
    md: '6',
  },
  mdDown: {
    borderBottomWidth: 'hairline',
    borderBottomStyle: 'solid',
    borderBottomColor: 'border.paper',
    pb: '5',
  },
});
