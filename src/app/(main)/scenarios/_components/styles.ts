import { css, cx } from '@/styled-system/css';
import { systemText, systemTint } from '@/styles/systemColor';

/**
 * シナリオ一覧スタイル: グリーントーンのモック（docs/redegins/green-tone/mock）準拠
 */

// ScenarioCard スタイル（グリーントーンのモック準拠）
// 影も境界線も使わず、カード面（card.bg）とパネルの明るさの差で分ける。
// ホバーでは動かさず、面を白に寄せるだけ。
export const scenarioCard = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2.5',
  bg: 'card.bg',
  borderRadius: '[22px]',
  p: '2',
  pb: '3.5',
  cursor: 'pointer',
  color: 'text.body',
  textDecoration: 'none',
  transitionProperty: '[background-color]',
  transitionDuration: 'fast',
  transitionTimingFunction: 'default',
  _hover: {
    bg: 'bg.cardHover',
  },
  _focusVisible: {
    outline: 'focusRing',
    outlineOffset: '[2px]',
  },
});

export const cardThumbnail = css({
  position: 'relative',
  height: '[153px]',
  bg: 'bg.subtle',
  overflow: 'hidden',
  borderTopLeftRadius: '0',
  borderTopRightRadius: '[17px]',
  borderBottomLeftRadius: '[17px]',
  borderBottomRightRadius: '[17px]',
});

export const cardThumbnailImage = css({
  objectFit: 'cover',
  // ホバーでは拡大せず、わずかに明るくするだけ
  transitionProperty: '[filter]',
  transitionDuration: 'fast',
  transitionTimingFunction: 'default',
  _groupHover: {
    filter: '[brightness(1.04)]',
  },
});

export const cardThumbnailPlaceholder = css({
  width: 'full',
  height: 'full',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '1.5',
});

/** 画像の無いサムネイル: システムの色＋白の斜線 */
// アイコンと「No Image」の文字は、システム名ラベルと同じ色（systemText）を継承する
export const cardThumbnailPlaceholderWithTint = cx(
  cardThumbnailPlaceholder,
  systemTint,
  systemText,
);

export const cardThumbnailPlaceholderIcon = css({
  w: '6',
  h: '6',
});

export const cardThumbnailPlaceholderText = css({
  fontSize: 'xs',
  fontWeight: 'medium',
});

// システム名ラベル（CSS mask による逆角丸カットアウト）
export const cardSystemLabel = css({
  position: 'absolute',
  top: '0',
  left: '0',
  maxW: '[70%]',
  pt: '0',
  pb: '1',
  pl: '0',
  pr: '1',
  display: 'flex',
  alignItems: 'center',
  // カード面と同色にしてカード角の切り欠きとして見せる（ホバーで面と一緒に白へ）
  bg: 'card.bg',
  borderBottomRightRadius: '3.5',
  transitionProperty: '[background-color]',
  transitionDuration: 'fast',
  transitionTimingFunction: 'default',
  _groupHover: {
    bg: 'bg.cardHover',
  },
  _before: {
    content: '""',
    position: 'absolute',
    top: '0',
    left: '[100%]',
    w: '[12px]',
    h: '[12px]',
    bg: '[inherit]',
    maskImage:
      '[radial-gradient(circle at 100% 100%, transparent 11.5px, black calc(11.5px + 1px))]',
  },
  _after: {
    content: '""',
    position: 'absolute',
    top: '[100%]',
    left: '0',
    w: '[12px]',
    h: '[12px]',
    bg: '[inherit]',
    maskImage:
      '[radial-gradient(circle at 100% 100%, transparent 11.5px, black calc(11.5px + 1px))]',
  },
});

// システム名テキスト（色はシステム別）
const cardSystemLabelTextBase = css({
  px: '2',
  py: '0.5',
  fontSize: 'xs',
  fontWeight: 'bold',
  truncate: true,
});

/** システム名ラベルの文字。サムネイルの地と同じ系統の濃い色 */
export const cardSystemLabelText = cx(cardSystemLabelTextBase, systemText);

// お気に入りボタン - Pencilデザイン準拠
export const cardFavoriteButton = css({
  position: 'absolute',
  top: '2.5',
  right: '2.5',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  w: '[28px]',
  h: '[28px]',
  borderRadius: '[14px]',
  // 画像上のスクリム（生rgba→overlayトークン。値は同値: 0.25 / 0.40）
  bg: 'overlay.25',
  transitionProperty: 'common',
  transitionDuration: 'fast',
  zIndex: '[1]',
  _hover: {
    bg: 'overlay.40',
  },
});

export const cardFavoriteIcon = css({
  w: '3.5',
  h: '3.5',
  color: 'icon.white',
});

export const cardContent = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
  flex: '1',
  px: '2.5',
});

export const cardTitle = css({
  fontSize: '[15px]',
  fontWeight: 'bold',
  color: 'text.title',
  lineClamp: 2,
  lineHeight: 'tight',
  textWrap: 'balance',
});

export const cardMeta = css({
  display: 'flex',
  alignItems: 'center',
  gap: '3.5',
  fontSize: '[12px]',
  color: 'text.secondary',
});

export const cardMetaItem = css({
  display: 'flex',
  alignItems: 'center',
  gap: '1.5',
});

export const cardMetaIcon = css({
  w: '3.5',
  h: '3.5',
  color: 'text.secondary',
});

export const cardTags = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '1.5',
});

export const cardDescription = css({
  fontSize: 'xs',
  color: 'text.secondary',
  lineClamp: 3,
  lineHeight: 'relaxed',
});

// ===== ScenarioCardAlt（モック準拠の比較用バリアント） =====
// ノッチ無し / 左上バッジ / 画像フルブリード / 概要なし
export const cardAlt = css({
  display: 'flex',
  flexDirection: 'column',
  // ScenarioCard と同じ面の表現（影・境界線なし、ホバーで白へ）
  bg: 'card.bg',
  borderRadius: '[22px]',
  overflow: 'hidden',
  cursor: 'pointer',
  transitionProperty: '[background-color]',
  transitionDuration: 'fast',
  transitionTimingFunction: 'default',
  _hover: {
    bg: 'bg.cardHover',
  },
  _focusVisible: {
    outline: 'focusRing',
    outlineOffset: '[2px]',
  },
});

export const cardAlt_thumb = css({
  position: 'relative',
  width: 'full',
  aspectRatio: '[3/2]',
  bg: 'bg.subtle',
  overflow: 'hidden',
});

export const cardAlt_image = css({
  objectFit: 'cover',
  transitionProperty: '[filter]',
  transitionDuration: 'fast',
  transitionTimingFunction: 'default',
  _groupHover: {
    filter: '[brightness(1.04)]',
  },
});

export const cardAlt_badge = css({
  position: 'absolute',
  top: '2',
  left: '2',
  zIndex: '[1]',
  borderRadius: 'full',
});

export const cardAlt_content = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
  p: '2.5',
});

export const cardAlt_title = css({
  fontSize: '[14px]',
  fontWeight: 'bold',
  color: 'text.title',
  lineHeight: 'tight',
  lineClamp: 2,
  textWrap: 'balance',
});

export const cardAlt_system = css({
  fontSize: '[12px]',
  color: 'text.secondary',
});

export const cardAlt_tags = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '1.5',
});

export const cardAlt_meta = css({
  display: 'flex',
  alignItems: 'center',
  gap: '3.5',
  fontSize: '[12px]',
  color: 'text.secondary',
});

// ScenarioList スタイル
export const scenarioListContainer = css({
  display: 'grid',
  // カードは212px以上を確保し、画面がそれより狭い場合だけ幅に収める。
  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))',
  gap: '5',
});

// 空状態コンテナ（Pencilデザイン準拠）
export const scenarioListEmpty = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  flex: '1',
  py: '10',
  gap: '5',
});

// 空状態アイコンフレーム（80x80 円形）
export const scenarioListEmptyIconFrame = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  w: '16',
  h: '16',
});

export const scenarioListEmptyIcon = css({
  w: '8',
  h: '8',
  color: 'text.secondary',
});

export const scenarioListEmptyText = css({
  fontSize: '[16px]',
  fontWeight: 'semibold',
  color: 'text.title',
  textAlign: 'center',
});

export const scenarioListEmptySubtext = css({
  fontSize: 'xs',
  fontWeight: 'normal',
  color: 'text.secondary',
  textAlign: 'center',
});

// 空状態アクションボタン群
export const scenarioListEmptyActions = css({
  display: 'flex',
  gap: '3.5',
});

// ページスタイル
export const pageContainer = css({
  display: 'flex',
  flexDirection: 'column',
  flex: '1',
});

// ===== 共有スタイル =====

// 検索結果ヘッダー（件数 + ソート）
export const resultHeader = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '2',
  mb: '5',
});

export const resultCount = css({
  fontSize: '[12px]',
  color: 'gray.500',
});

// ソートエリア（Pencilデザイン準拠）
export const sortArea = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
});

export const sortLabel = css({
  fontSize: '[12px]',
  color: 'gray.500',
});

export const sortSelectWrapper = css({
  width: '[119px]',
});

export const loadMoreContainer = css({
  display: 'flex',
  justifyContent: 'center',
  pt: '3.5',
});

export const loadMoreButton = css({
  px: '7',
});

export const loadMoreIcon = css({
  color: 'gray.500',
});
