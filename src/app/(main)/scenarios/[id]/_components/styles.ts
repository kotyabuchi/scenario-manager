import { css } from '@/styled-system/css';

// ========================================
// Sub Header アクション（Pencil準拠）
// ========================================
// ========================================
// シナリオ情報（First View - Pencil準拠）
// ========================================
// ソース情報バッジ
// ========================================
// セクション共通（Pencil準拠）
// ========================================
export const section = css({
  w: 'full',
});

export const section_title = css({
  fontSize: 'md',
  fontWeight: 'semibold',
  color: 'text.title',
  mb: '3.5',
});

export const section_header = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  mb: '5',
  // タイトル(h2)自身の下マージンを打ち消して上下中央揃えを成立させる
  '& h2': { mb: '0' },
});

export const section_headerActions = css({
  display: 'flex',
  alignItems: 'center',
  gap: '3.5',
});

export const section_count = css({
  fontSize: 'xs',
  color: 'text.secondary',
  ml: 'sm',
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

// ========================================
// 横スクロールセクション（Pencil準拠）
// ========================================
// ========================================
// セッション行（モック準拠: バッジ＋卓名＋詳細を見る＋メタ行）
// ========================================
export const sessionList = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2.5',
});

export const sessionRow = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
});

// リスト内アイテムの区切り線（セクション区切りの divider より軽量）
export const listDivider = css({
  border: 'none',
  h: '[1px]',
  w: 'full',
  bg: 'border.paper',
  m: '0',
});

export const sessionRow_top = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
});

// 卓名（セッション詳細へのリンク。当たり判定は文字列幅のみ）
export const sessionRow_name = css({
  minWidth: '0',
  fontSize: 'xs',
  fontWeight: 'semibold',
  color: 'text.body',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  textDecoration: 'none',
});

// ユーザーページへのリンク（メタ行内の名前用・動画/セッション共用）
export const userLink = css({
  color: '[inherit]',
  textDecoration: 'none',
  transitionProperty: '[color]',
  transitionDuration: 'fast',
  transitionTimingFunction: 'default',
  _hover: {
    color: 'text.body',
  },
});

export const sessionRow_meta = css({
  display: 'flex',
  flexWrap: 'wrap',
  columnGap: '3.5',
  rowGap: '1',
  fontSize: 'xs',
  color: 'text.secondary',
});

export const sessionRow_metaItem = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '1',
});

// ========================================
// 動画行（モック準拠: 小サムネ左＋タイトル・投稿者のコンパクトリスト）
// ========================================
export const videoList = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
});

export const videoRow = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2.5',
});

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
});

export const videoRow_playIcon = css({
  position: 'absolute',
  top: '[50%]',
  left: '[50%]',
  transform: 'translate(-50%, -50%)',
  color: '[white/50]',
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
  color: 'white',
  fontSize: '[10px]',
  cursor: 'pointer',
  transitionProperty: '[opacity]',
  transitionDuration: 'fast',
  border: 'none',
  width: 'full',
  height: 'full',
  _hover: {
    opacity: '[hover]',
  },
});

export const videoRow_placeholder = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 'full',
  height: 'full',
  bg: 'gray.700',
  color: '[white/50]',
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
});

export const videoRow_meta = css({
  display: 'flex',
  alignItems: 'center',
  gap: '1.5',
  mt: '1',
  color: 'text.secondary',
  fontSize: 'xs',
});

export const video_thumbnailImage = css({
  objectFit: 'cover',
});

// ========================================
// レビューセクション（Pencil準拠）
// ========================================
export const reviewsHeader = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  columnGap: '3.5',
  rowGap: '2',
  mb: '3.5',
  // タイトル(h2)自身の下マージンを打ち消して上下中央揃えを成立させる
  '& h2': { mb: '0' },
});

export const reviewsControls = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  columnGap: '3.5',
  rowGap: '2',
  mb: '3.5',
  // ラベル内では折り返さず、コントロール単位で折り返す
  whiteSpace: 'nowrap',
});

// 並び順Selectの幅を内容に合わせて絞るラッパー
export const reviewsSort = css({
  w: '32',
});

export const reviewList = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '3.5',
});

// ========================================
// レビューカード（Pencil準拠）
// ========================================
export const reviewCard = css({
  w: 'full',
});

export const reviewCard_hidden = css({
  opacity: '[0.5]',
});

export const reviewCard_header = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  w: 'full',
});

export const reviewCard_left = css({
  display: 'flex',
  alignItems: 'center',
  gap: '3.5',
});

export const reviewCard_stars = css({
  display: 'flex',
  alignItems: 'center',
  gap: '[2px]',
  color: 'orange.400',
});

export const reviewCard_starEmpty = css({
  color: 'gray.200',
});

export const reviewCard_ratingValue = css({
  fontSize: 'sm',
  fontWeight: 'semibold',
  color: 'text.title',
});

export const reviewCard_actions = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
});

export const reviewCard_actionText = css({
  fontSize: 'xs',
  color: 'text.body',
  cursor: 'pointer',
  textDecoration: 'none',
});

export const reviewCard_userInfo = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
  mt: '3.5',
});

// 名前＋@ハンドルのグループ（全体がユーザーページへのリンク）。
// インライン整列で自然にベースラインが揃う。下線は内側の単一インラインspanに
// 引くことで、名前と@ハンドルの間隔も含めて1本に連続させる
export const reviewCard_nameGroup = css({
  // ハーフレディングを刈り取り、アバターに対して光学中央揃え
  textTrim: true,
  textDecoration: 'none',
});

export const reviewCard_avatar = css({
  w: '7',
  h: '7',
  borderRadius: 'full',
  bg: 'bg.subtle',
  overflow: 'hidden',
});

export const reviewCard_avatarPlaceholder = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  w: '7',
  h: '7',
  borderRadius: 'full',
  bg: 'bg.subtle',
  color: 'text.secondary',
  fontSize: 'xs',
});

export const reviewCard_userName = css({
  fontSize: 'xs',
  fontWeight: 'medium',
  color: 'text.title',
});

export const reviewCard_handle = css({
  fontSize: 'xs',
  color: 'text.secondary',
  // 名前との間隔4px（inlineのためgapではなくmarginで確保）
  ml: '1',
});

export const reviewCard_date = css({
  fontSize: 'xs',
  color: 'text.secondary',
  // モック準拠: ユーザー情報行の右端に寄せる
  ml: 'auto',
});

export const reviewCard_content = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '3.5',
  mt: '3.5',
});

export const reviewCard_commentText = css({
  fontSize: 'xs',
  color: 'text.body',
  lineHeight: '[1.6]',
  whiteSpace: 'pre-wrap',
});

export const reviewCard_spoilerToggle = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
  color: 'text.title',
  fontSize: 'xs',
  fontWeight: 'medium',
  cursor: 'pointer',
  textDecoration: 'none',
  // 開閉状態でキャレットを回転（data-expanded はコンポーネント側で付与）。
  // 小さな機能フィードバックのため、Selectのインジケーターと同様に
  // prefers-reduced-motion でも回転させる
  '& svg': {
    transitionProperty: '[transform]',
    transitionDuration: 'fast',
    transitionTimingFunction: 'ease-out',
  },
  '&[data-expanded] svg': {
    transform: 'rotate(180deg)',
  },
});

export const reviewCard_spoilerContent = css({
  mt: 'sm',
  fontSize: 'xs',
  color: 'text.body',
  lineHeight: '[1.6]',
  whiteSpace: 'pre-wrap',
});

export const reviewCard_hiddenMessage = css({
  fontSize: 'xs',
  color: 'gray.600',
  fontStyle: 'italic',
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

export const review_avatarImage = css({
  objectFit: 'cover',
});
