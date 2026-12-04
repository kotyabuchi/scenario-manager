import { css, cx } from '@/styled-system/css';

/**
 * シナリオ登録フォーム スタイル
 *
 * モック準拠: docs/designs/mocks/scenario_create_pc/screen.png
 */

export const basicMain = css({
  display: 'grid',
  gap: '6',
  alignItems: 'start',
  md: { gridTemplateColumns: 'auto minmax(0, 1fr)' },
});

export const basicFields = css({
  display: 'grid',
  gap: '4',
  minW: '0',
});

export const basicDetails = css({
  display: 'grid',
  gap: '4',
  md: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
});

export const playConditions = css({
  display: 'grid',
  gap: '6',
  md: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
});

export const distributionLiveRegion = css({
  '&:not(:empty)': { mt: '4' },
});

export const distributionHintContent = css({
  display: 'flex',
  gap: '2',
  alignItems: 'flex-start',
});

export const distributionHintIcon = css({
  color: 'text.secondary',
  flexShrink: '0',
});

export const distributionHintLink = css({
  justifySelf: 'start',
});

export const previewStoryFrame = css({
  md: { maxW: 'sidePanelWidth', mx: 'auto' },
});

// フォームカード（maxW: 800px, overflow hidden でフッターの hr がカード端まで伸びる）
export const form_card = css({
  bg: 'white',
  borderRadius: 'square',
  // biome-ignore lint/plugin: 影を解除する none が Panda の shadows トークンにない
  shadow: '[none]',
  w: 'full',
  maxW: 'contentWidth.standard',
  overflow: 'hidden',
  lg: {
    borderRadius: '2xl',
    shadow: 'card.default',
  },
});

// カード内部のコンテンツエリア
export const form_body = css({
  p: '8',
  display: 'flex',
  flexDirection: 'column',
  gap: '10',
});

// トップ行（画像 + 右フィールド群）
export const form_topRow = css({
  display: 'flex',
  gap: '8',
  flexDirection: 'column',
  lg: {
    flexDirection: 'row',
  },
});

// 画像セクション
export const form_imageSection = css({
  flexShrink: '0',
  alignSelf: 'center',
  lg: {
    alignSelf: 'flex-start',
  },
});

// 画像アップロードラッパー
export const form_imageUploadWrapper = css({
  w: '70',
});

// 画像プレビュー
export const form_imagePreview = css({
  position: 'relative',
  w: '70',
  h: '70',
  borderRadius: 'xl',
  overflow: 'hidden',
  shadow: 'sm',
});

// プレビュー画像
export const form_previewImage = css({
  w: 'full',
  h: 'full',
  objectFit: 'cover',
});

// 画像削除ボタン
export const form_imageRemove = css({
  position: 'absolute',
  bottom: '2',
  right: '2',
});

// 右側フィールド群（name → system → handout → author を縦積み）
export const form_rightFields = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '5',
  flex: '1',
  minW: '0',
});

// ラジオボタン横並び
export const form_radioRow = css({
  flexDirection: 'row',
  alignItems: 'center',
  h: '11',
});

// フル幅セクション（概要、タグ等）
export const form_section = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '6',
});

// スライダーグリッド（プレイ人数 + プレイ時間の2カラム）
export const form_sliderGrid = css({
  display: 'grid',
  gridTemplateColumns: '1fr',
  gap: '6',
  sm: {
    gridTemplateColumns: '1fr 1fr',
  },
});

// スライダーフィールドコンテナ
export const form_field = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
  flex: '1',
  minW: '0',
});

// ラベル
export const form_label = css({
  fontSize: 'sm',
  fontWeight: 'medium',
  color: 'gray.700',
});

// スライダーコントロール群
export const form_sliderControls = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '3',
});

// スライダーの現在値表示
export const form_sliderValue = css({
  fontSize: 'sm',
  fontWeight: 'medium',
  color: 'primary.700',
  textAlign: 'center',
});

// スライダーの最小/最大値表示
export const form_sliderMinMax = css({
  display: 'flex',
  justifyContent: 'space-between',
  fontSize: 'xs',
  color: 'gray.400',
});

// チップ群
export const form_chips = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '2',
});

export const skeleton_radioOptions = cx(form_radioRow, form_chips);

// インポート誘導バナー
export const form_importBanner = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '3',
  bg: 'primary.50',
  borderRadius: 'lg',
  px: '4',
  py: '3',
  overflow: 'hidden',
});

export const form_importBanner_content = css({
  display: 'flex',
  alignItems: 'flex-start',
  gap: '2',
});

export const form_importBanner_icon = css({
  color: 'primary.700',
  flexShrink: '0',
  mt: '0.5',
});

export const form_importBanner_text = css({
  color: 'primary.700',
  fontSize: 'sm',
  lineHeight: 'normal',
});

// フッター区切り線
export const form_divider = css({
  borderStyle: 'none',
  borderTopStyle: 'solid',
  borderTopWidth: 'hairline',
  borderTopColor: 'gray.200',
  m: '0',
});

// フッター（キャンセル + 登録を右寄せ）
export const form_footer = css({
  display: 'flex',
  justifyContent: 'flex-end',
  alignItems: 'center',
  gap: '4',
  px: '8',
  py: '6',
});
