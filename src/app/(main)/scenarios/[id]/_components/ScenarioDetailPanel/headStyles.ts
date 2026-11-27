import { css, cva, cx } from '@/styled-system/css';
import { systemText, systemTint } from '@/styles/systemColor';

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
