import { css, cva, cx } from '@/styled-system/css';
import { systemText, systemTint } from '@/styles/systemColor';

/**
 * ScenarioDetailPanel（詳細ペイン）スタイル
 *
 * 2ペイン右側の詳細。タブと目次を使わずセクションを縦に並べる。
 * パネル幅でレイアウトを切り替えるためコンテナクエリを使う。
 */
export const panel = css({
  containerType: 'inline-size',
  display: 'flex',
  flexDirection: 'column',
  gap: '3.5',
});

// --- ヘッダーバー（戻るリンク＋お気に入り/セッション作成） ---

export const headerBar = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  columnGap: '2.5',
  rowGap: '2',
});

export const headerBar_back = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '1',
  fontSize: 'xs',
  fontWeight: 'medium',
  color: 'text.body',
  textDecoration: 'none',
  // ラベルのハーフレディングを刈り取り、CaretLeftと光学中央揃え
  '& > span': {
    textTrim: true,
  },
});

// 2ペインの表示領域に合わせ、親のシナリオレイアウトを基準に切り替える。
export const headerBar_backWide = css({
  display: 'none',
  '@container scenario-shell (min-width: 1072px)': {
    display: 'inline-flex',
  },
});

export const headerBar_backNarrow = css({
  display: 'inline-flex',
  '@container scenario-shell (min-width: 1072px)': { display: 'none' },
});

export const headerBar_actions = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  minWidth: '0',
  maxWidth: 'full',
  gap: '2',
});

// お気に入りON時の星色
export const headerBar_starActive = css({
  color: 'orange.400',
});

// ヘッド＋シナリオ概要をまとめる主カード（モック上段の白い面）
export const mainCard = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '4.5',
  bg: 'bg.card',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.paper',
  borderRadius: '3.5',
  p: '4.5',
});

// 主カード内のセクション区切り（<hr>）
export const mainCard_divider = css({
  border: 'none',
  h: '[1px]',
  w: 'full',
  m: '0',
  bg: 'border.paper',
});

export const overview_title = css({
  fontSize: 'md',
  fontWeight: 'semibold',
  color: 'text.title',
  mb: '2',
});

export const overview_text = css({
  fontSize: 'xs',
  lineHeight: 'relaxed',
  color: 'text.body',
  whiteSpace: 'pre-wrap',
});

export const main = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '3.5',
  minWidth: '0',
});

// 関連セッション/プレイ動画/コメントの独立カード
export const sectionCard = css({
  bg: 'bg.card',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.paper',
  borderRadius: '3.5',
  p: '4.5',
  minWidth: '0',
});

// セクションカード群の配置。狭い時は縦積み、
// 広い時はセッション全幅＋動画/コメントを2カラム（3カラム均等はコメントが窮屈になるため不採用）
export const sectionsGrid = css({
  display: 'grid',
  gridTemplateColumns: '1fr',
  gap: '3.5',
  '@container (min-width: 900px)': {
    gridTemplateColumns: '[repeat(2, 1fr)]',
    '& > :first-child': {
      gridColumn: '[1 / -1]',
    },
  },
});

// アンカースクロール時に上端へ余白を確保
export const sectionAnchor = css({
  scrollMarginTop: '5',
});

// --- ScenarioDetailHead（上部情報群 / first-view）---

export const head = css({
  // サムネをカード端まで余白なしで出すため padding は持たない。
  // はみ出しは overflow:hidden で角丸に合わせて切る。
  containerType: 'inline-size',
  display: 'flex',
  flexWrap: 'wrap',
  // mainCard 内のブロックとして扱う。mainCard との二重ボーダーを避けるため
  // 独自ボーダーは持たず、サムネの角丸クリップのため radius + overflow のみ残す
  borderRadius: '2.5',
  overflow: 'hidden',
});

export const head_thumbnail = css({
  position: 'relative',
  width: 'full',
  aspectRatio: '[16/9]',
  flexShrink: 0,
  // 広い時は左に固定幅で縦に伸ばす（カード端まで余白なし）
  '@container (min-width: 560px)': {
    width: '[255px]',
    aspectRatio: '[auto]',
    alignSelf: 'stretch',
    minHeight: '[187px]',
  },
});

export const head_thumbnailPlaceholder = css({
  display: 'grid',
  placeItems: 'center',
  width: 'full',
  aspectRatio: '[16/9]',
  flexShrink: 0,
  '@container (min-width: 560px)': {
    width: '[255px]',
    aspectRatio: '[auto]',
    alignSelf: 'stretch',
    minHeight: '[187px]',
  },
});

/** 画像の無いカバー: システムの色＋白の斜線 */
export const head_thumbnailPlaceholderWithTint = cx(
  head_thumbnailPlaceholder,
  systemTint,
  systemText,
);

export const head_content = css({
  flex: '1',
  minWidth: '[204px]',
  display: 'flex',
  flexDirection: 'column',
  gap: '2.5',
  // padding は content 側に持たせる（サムネは余白なし）
  p: '4.5',
});

// シナリオ名の上の行。
// 狭い時: 縦並び・左寄せ / 広い時: 左=バッジ群（残り領域）/ 右=評価（縮小なし）
export const head_topRow = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: '2',
  '@container (min-width: 560px)': {
    flexDirection: 'row',
    alignItems: 'center',
    gap: '2.5',
  },
});

export const head_badges = css({
  flex: '1',
  minWidth: '0',
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '1.5',
});

// シナリオ名＋システムは余白を詰めて1グループに
export const head_titleGroup = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1',
});

export const head_title = css({
  fontSize: 'lg',
  fontWeight: 'bold',
  lineHeight: 'tight',
  color: 'text.title',
});

export const head_system = css({
  fontSize: 'xs',
  fontWeight: 'medium',
  color: 'text.secondary',
});

export const head_tags = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '1.5',
});

export const head_description = css({
  fontSize: 'xs',
  lineHeight: 'relaxed',
  color: 'text.secondary',
});

export const head_metaRow = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  columnGap: '3.5',
  rowGap: '2.5',
  mt: '1',
});

// メタ項目間の縦区切り線（装飾のためaria-hidden）
export const head_metaDivider = css({
  alignSelf: 'stretch',
  width: '[1px]',
  bg: 'border.paper',
  flexShrink: 0,
});

export const head_metaItem = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
});

export const head_metaIcon = css({
  color: 'icon.muted',
  flexShrink: 0,
});

export const head_metaText = css({
  display: 'flex',
  flexDirection: 'column',
  lineHeight: 'tight',
});

export const head_metaLabel = css({
  fontSize: 'xs',
  color: 'text.secondary',
});

export const head_metaValue = css({
  fontSize: 'xs',
  fontWeight: 'medium',
  color: 'text.body',
});

export const head_rating = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
  flexShrink: 0,
  whiteSpace: 'nowrap',
});

export const head_ratingStars = css({
  display: 'flex',
  color: 'rating.filled',
});

// 星の塗り/空きの濃淡（インラインstyleを避ける）
export const head_star = cva({
  base: {},
  variants: {
    filled: {
      true: { opacity: '[1]' },
      false: { opacity: '[0.3]' },
    },
  },
});

// next/image (fill) の object-fit をクラスで指定
export const head_thumbnailImage = css({
  objectFit: 'cover',
});

export const head_ratingText = css({
  fontSize: 'xs',
  color: 'text.secondary',
});

export const head_sourceRow = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '2',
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
  gap: '2.5',
});

export const actions_button = css({
  borderRadius: '3.5',
  height: '[calc(token(spacing.12) - token(spacing.0.5))]',
  minWidth: '[calc(token(spacing.12) - token(spacing.0.5))]',
});

export const stats = css({
  display: 'grid',
  gridTemplateColumns:
    '[repeat(auto-fit, minmax(min(100%, calc(token(sizes.36) + token(spacing.1.5))), 1fr))]',
  gap: '4',
  m: '0',
});

export const stats_card = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1.5',
  p: '5',
  bg: 'card.bg',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.paper',
  borderRadius: '6',
});

export const stats_label = css({
  fontSize: '[calc((token(fontSizes.xs) + token(fontSizes.sm)) / 2)]',
  color: 'text.secondary',
});

export const stats_value = css({
  m: '0',
  fontSize: '[calc(token(fontSizes.2xl) + token(sizes.0.5))]',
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
  top: '0',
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
