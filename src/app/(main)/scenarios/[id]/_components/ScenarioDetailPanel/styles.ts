import { css, cx } from '@/styled-system/css';
import { systemText, systemTint } from '@/styles/systemColor';

export const container = css({
  containerType: 'inline-size',
  containerName: 'scenario-detail',
  minWidth: '0',
});

export const panel = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '4',
  p: '4',
  bg: 'bg.panel',
  boxShadow: '[inset 0 0 0 1px token(colors.whiteA.50)]',
  borderRadius: '7',
  // 右列は詳細の列が広い時だけ出す（狭い時は目次ボタンに切り替わる）
  '& > [data-scenario-detail-aside]': { display: 'none' },
  '@container scenario-detail (min-width: 920px)': {
    display: 'grid',
    gridTemplateColumns: '[minmax(0, 1fr) 280px]',
    alignItems: 'start',
    gap: '12',
    p: '10',
    '& > [data-scenario-detail-aside]': { display: 'flex' },
    '& > [data-scenario-detail-toc]': { display: 'none' },
    '& > article > section': { scrollMarginTop: '10' },
  },
});

export const article = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '8',
  minWidth: '0',
  // 目次ボタンが固定されるときも、移動先の見出しが隠れないようにする。
  '& > section': { scrollMarginTop: '20' },
});

export const sectionContent = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '3.5',
});

export const sectionTitle = css({
  fontSize: 'xl',
  fontWeight: 'semibold',
  color: 'text.title',
});

export const overview_text = css({
  color: 'text.body',
  fontSize: 'md',
  lineHeight: 'relaxed',
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
});

export const tagList = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '2',
  listStyle: 'none',
  m: '0',
  p: '0',
});

export const divider = css({
  border: 'none',
  h: '[1px]',
  m: '0',
  bg: 'border.paper',
});

export const hero = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '5',
  minWidth: '0',
});

export const hero_media = css({
  position: 'relative',
  display: 'flex',
  alignItems: 'flex-end',
  height: '[calc(token(sizes.48) + token(spacing.2))]',
  overflow: 'hidden',
  borderRadius: '6',
  // ミニ一覧のサムネと同じ白の縁取り。システム色のフォールバックでも面と見分けられる
  borderWidth: '2px',
  borderStyle: 'solid',
  borderColor: 'bg.card',
  padding: '4',
});

export const hero_image = css({
  objectFit: 'cover',
});

export const hero_placeholder = cx(
  css({
    position: 'absolute',
    inset: '0',
    display: 'grid',
    placeItems: 'center',
  }),
  systemTint,
  systemText,
);

export const hero_system = css({
  position: 'relative',
  borderRadius: '2.5',
  bg: 'overlay.light',
  color: 'text.body',
  px: '3',
  py: '1',
  fontSize: 'xs',
  fontWeight: 'semibold',
  overflowWrap: 'anywhere',
});

export const hero_heading = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
});

export const hero_title = css({
  fontSize: '3xl',
  lineHeight: 'tight',
  fontWeight: 'bold',
  color: 'text.title',
  overflowWrap: 'anywhere',
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
});

export const hero_meta = css({
  color: 'text.secondary',
  fontSize: 'sm',
  overflowWrap: 'anywhere',
});

export const actions = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
});

export const actions_controls = css({
  display: 'flex',
  flexWrap: 'wrap',
  // 2ペインの詳細（1440px 幅で本文 560px）でも、募集・お気に入り・プレイ済み・配布が1行に収まる間隔
  gap: '2',
});

export const actions_button = css({
  borderRadius: '3.5',
  height: '[calc(token(spacing.12) - token(spacing.0.5))]',
  minWidth: '[calc(token(spacing.12) - token(spacing.0.5))]',
});

export const stats = css({
  display: 'grid',
  gridTemplateColumns:
    // 2ペインの詳細（1440px 幅で本文 560px）でも4枚が1行に並ぶ最小幅
    '[repeat(auto-fit, minmax(min(100%, token(sizes.32)), 1fr))]',
  gap: '3',
  m: '0',
});

export const stats_card = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1.5',
  px: '4',
  py: '5',
  bg: 'card.bg',
  borderRadius: '6',
});

export const stats_label = css({
  fontSize: 'sm',
  color: 'text.secondary',
});

export const stats_value = css({
  m: '0',
  // 「2〜4時間」が狭いカードでも折り返さない大きさ
  fontSize: 'xl',
  fontWeight: 'semibold',
  letterSpacing: '[-0.01em]',
  color: 'text.title',
  overflowWrap: 'anywhere',
});

export const basicInfo = css({
  display: 'grid',
  gridTemplateColumns:
    '[repeat(auto-fill, minmax(min(100%, calc(token(sizes.56) - token(spacing.1))), 1fr))]',
  gap: '2.5',
  m: '0',
});

export const basicInfo_tile = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1',
  px: '4.5',
  py: '3.5',
  bg: 'bg.sunken',
  borderRadius: '4',
});

export const basicInfo_label = css({
  fontSize: 'xs',
  color: 'text.secondary',
});

export const basicInfo_value = css({
  m: '0',
  fontSize: '[calc((token(fontSizes.sm) + token(fontSizes.md)) / 2)]',
  fontWeight: 'medium',
  color: 'text.body',
  overflowWrap: 'anywhere',
});

export const basicInfo_link = css({
  textDecoration: 'underline',
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
});

export const aside = css({
  position: 'sticky',
  // スクロール領域の上端のフェードより内側に固定する。
  top: '8',
  alignSelf: 'start',
  display: 'flex',
  flexDirection: 'column',
  gap: '5',
  minW: '0',
});

export const aside_tocTitle = css({
  m: '0',
  mb: '2.5',
  px: '3.5',
  fontSize: '[calc((token(fontSizes.xs) + token(fontSizes.sm)) / 2)]',
  fontWeight: 'semibold',
  color: 'text.secondary',
});

export const nextSession = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2.5',
  p: '[calc(token(spacing.5) + token(sizes.0.5))]',
  bg: 'card.bg',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.paper',
  borderRadius: '[calc(token(radii.6) + token(radii.0.5))]',
  minW: '0',
});

export const nextSession_title = css({
  m: '0',
  fontSize: '[calc((token(fontSizes.xs) + token(fontSizes.sm)) / 2)]',
  fontWeight: 'semibold',
  color: 'text.secondary',
});

export const nextSession_time = css({
  m: '0',
  fontSize: '3xl',
  fontWeight: 'semibold',
  letterSpacing: '[-0.01em]',
  color: 'text.title',
});

export const nextSession_date = css({
  m: '0',
  fontSize: '[calc((token(fontSizes.sm) + token(fontSizes.md)) / 2)]',
  color: 'text.body',
});

export const nextSession_link = css({
  alignSelf: 'flex-start',
  fontSize: 'sm',
  color: 'primary.text',
  textDecoration: 'underline',
  overflowWrap: 'anywhere',
  _hover: { color: 'primary.hover' },
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
});

export const nextSession_participants = css({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '2',
  m: '0',
  mt: '1.5',
  fontSize: '[calc((token(fontSizes.xs) + token(fontSizes.sm)) / 2)]',
  color: 'text.secondary',
});

export const nextSession_count = css({
  m: '0',
  fontSize: 'sm',
  fontWeight: 'semibold',
  color: 'text.title',
});

export const asideStory = css({
  display: 'grid',
  gridTemplateColumns:
    '[minmax(0, 1fr) min(50%, calc(token(sizes.72) - token(sizes.2)))]',
  gap: '4',
  p: '4',
  bg: 'bg.page',
});

export const asideStory_column = css({
  maxW: '[calc(token(sizes.72) - token(sizes.2))]',
});

export const asideStory_article = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '4',
});

export const asideStory_section = css({
  minH: '96',
  p: '4',
  bg: 'card.bg',
  borderRadius: '6',
});
