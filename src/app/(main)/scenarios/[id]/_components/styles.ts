import { css, cva } from '@/styled-system/css';

// 関連セッション・プレイ動画
export const section = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '3',
  minW: '0',
});

export const section_title = css({
  m: '0',
  fontSize: 'xl',
  fontWeight: 'semibold',
  color: 'text.title',
});

export const section_header = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  columnGap: '3.5',
  rowGap: '2',
});

export const section_headerActions = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  columnGap: '3.5',
  rowGap: '2',
});

export const section_empty = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '3.5',
  py: '7',
  textAlign: 'center',
  color: 'text.secondary',
  fontSize: 'xs',
});

export const section_emptyText = css({
  display: 'flex',
  alignItems: 'center',
  gap: 'xs',
});

export const relatedList = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '3',
  listStyle: 'none',
  m: '0',
  p: '0',
});

export const relatedCard = css({
  display: 'flex',
  alignItems: 'center',
  gap: '4',
  p: '3',
  bg: 'card.bg',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.paper',
  borderRadius: '5',
  minW: '0',
});

export const sessionRow = css({
  color: 'text.title',
  textDecoration: 'none',
  transitionProperty: 'common',
  transitionDuration: 'fast',
  transitionTimingFunction: 'default',
  _hover: { bg: 'bg.cardHover', borderColor: 'border.paperStrong' },
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
});

export const sessionRow_date = cva({
  base: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: '0',
    w: '14',
    h: '14',
    borderRadius: '4',
    fontSize: 'xs',
    lineHeight: 'tight',
  },
  variants: {
    isUpcoming: {
      true: { bg: 'primary.default', color: 'primary.textOnPrimary' },
      false: { bg: 'bg.muted', color: 'text.body' },
    },
  },
});

export const sessionRow_day = css({
  fontSize: 'xl',
  fontWeight: 'semibold',
});

export const sessionRow_info = css({
  display: 'flex',
  flexDirection: 'column',
  flex: '1',
  gap: '1',
  minW: '0',
  overflowWrap: 'anywhere',
});

export const sessionRow_name = css({
  fontSize: 'sm',
  fontWeight: 'semibold',
});

export const sessionRow_meta = css({
  fontSize: 'xs',
  color: 'text.secondary',
});

export const sessionRow_caret = css({
  w: '4.5',
  h: '4.5',
  flexShrink: '0',
  color: 'text.secondary',
});

// 動画の投稿者ページへのリンク
export const userLink = css({
  color: '[inherit]',
  textDecoration: 'none',
  transitionProperty: '[color]',
  transitionDuration: 'fast',
  transitionTimingFunction: 'default',
  _hover: { color: 'text.body' },
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
});

// ========================================
// 動画行
// ========================================
// サムネイル全面のリンク（ネタバレ解除後のみ表示）
export const videoRow_thumbnailLink = css({
  position: 'relative',
  display: 'block',
  width: 'full',
  height: 'full',
});

// スクリーンリーダー専用テキスト
export const srOnly = css({
  srOnly: true,
});

export const videoRow_thumbnail = css({
  position: 'relative',
  width: '[102px]',
  aspectRatio: '[16/9]',
  borderRadius: 'lg',
  overflow: 'hidden',
  bg: 'bg.subtle',
  flexShrink: '0',
  _focusVisibleWithin: { outline: 'focusRing', outlineOffset: '0.5' },
});

export const videoRow_playIcon = css({
  position: 'absolute',
  top: '[50%]',
  left: '[50%]',
  transform: 'translate(-50%, -50%)',
  color: 'overlay.light',
});

export const videoRow_spoilerOverlay = css({
  position: 'absolute',
  inset: '0',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '1',
  bg: 'overlay.dark',
  backdropFilter: '[blur(8px)]',
  color: 'text.white',
  fontSize: '2xs',
  cursor: 'pointer',
  transitionProperty: '[opacity]',
  transitionDuration: 'fast',
  border: 'none',
  width: 'full',
  height: 'full',
  _hover: {
    opacity: 'hover',
  },
});

export const videoRow_placeholder = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 'full',
  height: 'full',
  bg: 'gray.700',
  color: 'overlay.light',
});

export const videoRow_info = css({
  flex: '1',
  minWidth: '0',
});

export const videoRow_title = css({
  // 当たり判定を文字列幅に一致させる（blockだと行幅いっぱいになる）
  display: 'inline-block',
  maxWidth: 'full',
  fontSize: 'xs',
  fontWeight: 'medium',
  color: 'text.body',
  lineHeight: 'snug',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  textDecoration: 'none',
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
});

export const videoRow_meta = css({
  display: 'flex',
  alignItems: 'center',
  gap: '1.5',
  mt: '1',
  color: 'text.secondary',
  fontSize: 'xs',
  overflowWrap: 'anywhere',
});

export const video_thumbnailImage = css({
  objectFit: 'cover',
});

// ========================================
// レビューセクション
// ========================================
export const reviewSection = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '3.5',
  minW: '0',
});

export const reviewSection_header = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  columnGap: '3.5',
  rowGap: '2',
});

export const reviewSection_heading = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2.5',
});

export const reviewSection_title = css({
  m: '0',
  fontSize: 'xl',
  fontWeight: 'semibold',
  color: 'text.title',
});

export const reviewSection_count = css({
  px: '2.5',
  py: '0.5',
  borderRadius: '2',
  bg: 'bg.muted',
  color: 'text.title',
  fontSize: 'sm',
  fontWeight: 'semibold',
  fontVariantNumeric: 'tabular-nums',
});

export const reviewSection_controls = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'flex-end',
  columnGap: '3.5',
  rowGap: '2',
  ml: 'auto',
  // ラベル内では折り返さず、コントロール単位で折り返す
  whiteSpace: 'nowrap',
});

export const reviewSection_sort = css({
  w: '32',
});

export const reviewSection_list = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '3.5',
});

// ========================================
// レビューカード
// ========================================
export const reviewCard = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2.5',
  py: '5',
  px: '[calc(token(spacing.5) + token(sizes.0.5))]',
  bg: 'card.bg',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.paper',
  borderRadius: '[calc(token(radii.5) + token(radii.0.5))]',
  minW: '0',
});

export const reviewCard_header = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  columnGap: '3',
  rowGap: '2',
});

export const reviewCard_avatar = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  w: '9',
  h: '9',
  flexShrink: '0',
  borderRadius: '3',
  bg: 'bg.subtle',
  color: 'text.title',
  fontSize: 'sm',
  fontWeight: 'bold',
  overflow: 'hidden',
});

export const reviewCard_avatarImage = css({
  w: 'full',
  h: 'full',
  objectFit: 'cover',
});

export const reviewCard_userName = css({
  minW: '0',
  overflowWrap: 'anywhere',
  fontSize: 'sm',
  fontWeight: 'semibold',
  color: 'text.title',
  textDecoration: 'none',
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
});

export const reviewCard_rating = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '1',
  fontSize: '[calc((token(fontSizes.xs) + token(fontSizes.sm)) / 2)]',
  color: 'text.body',
  fontVariantNumeric: 'tabular-nums',
});

export const reviewCard_role = css({
  px: '2.5',
  py: '1',
  borderRadius: '2',
  bg: 'bg.sunken',
  fontSize: 'xs',
  color: 'text.secondary',
});

export const reviewCard_actionText = css({
  ml: 'auto',
  fontSize: 'xs',
  color: 'text.body',
  cursor: 'pointer',
  textDecoration: 'none',
  whiteSpace: 'nowrap',
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
});

export const reviewCard_commentText = css({
  m: '0',
  fontSize: 'sm',
  color: 'text.body',
  lineHeight: '[1.8]',
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
});

export const reviewCard_spoilerToggle = css({
  display: 'flex',
  alignItems: 'center',
  alignSelf: 'flex-start',
  gap: '2',
  color: 'text.title',
  fontSize: 'xs',
  fontWeight: 'medium',
  cursor: 'pointer',
  textDecoration: 'none',
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
  '& svg': {
    transitionProperty: '[transform]',
    transitionDuration: 'fast',
    transitionTimingFunction: 'ease-out',
  },
  '&[aria-expanded="true"] svg': {
    transform: 'rotate(180deg)',
  },
});

export const reviewCard_hiddenMessage = css({
  m: '0',
  fontSize: 'sm',
  color: 'text.secondary',
});

// ========================================
// もっと見るボタン
// ========================================
export const loadMore = css({
  display: 'flex',
  justifyContent: 'center',
  mt: '5',
});

// ========================================
// 区切り線
// ========================================
export const divider = css({
  border: 'none',
  h: '[1px]',
  bg: 'border.paper',
  my: '7',
});
