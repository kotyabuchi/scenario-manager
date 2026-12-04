import { creationLayout } from '@/components/blocks/CreationLayout';
import { css, cx } from '@/styled-system/css';

export const importWorkspace_scrollArea = cx(
  creationLayout.creationScrollArea,
  css({
    '@container two-pane-shell (min-width: 1072px)': {
      h: 'desktopContentHeight',
    },
  }),
);

export const importWorkspace_body = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  p: { base: '4', md: '6' },
});

export const importWorkspace_stepAnnouncement = css({ srOnly: true });

export const importSteps_list = css({
  display: 'grid',
  gap: '1',
  listStyleType: 'none',
});

export const importSteps_item = css({
  display: 'flex',
  alignItems: 'center',
  gap: '3',
  px: '3.5',
  py: '3',
  borderRadius: '2xl',
  fontSize: 'bodyCompact',
  color: 'text.body',
  '&[aria-current="step"]': {
    bg: 'bg.card',
    color: 'text.title',
    fontWeight: 'semibold',
  },
});

export const importSteps_mark = css({
  display: 'grid',
  placeItems: 'center',
  flexShrink: '0',
  w: '6',
  h: '6',
  borderRadius: 'lg',
  borderWidth: 'soft',
  borderStyle: 'solid',
  borderColor: 'border.control',
  fontSize: 'xs',
  fontWeight: 'bold',
  '&[data-filled="true"]': {
    bg: 'primary.default',
    borderColor: 'primary.default',
    color: 'primary.textOnPrimary',
  },
});

export const importSteps_completedLabel = css({ srOnly: true });

/** 見出しは <wbr> の位置でだけ折り返す（語の途中で切らない） */
export const importSidebar_title = cx(
  creationLayout.creationTitle,
  css({ wordBreak: 'keep-all' }),
);

export const importSidebar_sites = css({
  display: 'grid',
  gap: '2',
  listStyleType: 'none',
});

export const importSidebar_site = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2.5',
});

export const importSidebar_mark = css({
  display: 'grid',
  placeItems: 'center',
  flexShrink: '0',
  w: '8',
  h: '8',
  borderRadius: 'lg',
  fontSize: 'xs',
  fontWeight: 'bold',
  '&[data-site="BOOTH"]': {
    bg: 'warning.subtle',
    color: 'warning.text',
  },
  '&[data-site="TALTO"]': {
    bg: 'info.subtle',
    color: 'info.text',
  },
});

export const importSidebar_siteDetails = css({
  display: 'grid',
  color: 'text.secondary',
  fontSize: 'xs',
});

export const importSidebar_siteName = css({
  color: 'text.title',
  fontSize: 'sm',
  fontWeight: 'semibold',
});

export const urlStep_card = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '5',
  minW: '0',
  w: 'full',
  maxW: 'contentWidth.form',
  mx: 'auto',
  p: { base: '5', md: '8' },
  bg: 'bg.card',
  borderWidth: 'hairline',
  borderStyle: 'solid',
  borderColor: 'border.paper',
  borderRadius: '3xl-plus',
  shadow: 'card.default',
  '@container two-pane-shell (min-width: 1072px)': {
    mt: '16',
    px: '10',
    py: '9',
  },
});

export const urlStep_intro = css({
  display: 'grid',
  gap: '2',
});

export const urlStep_title = css({
  fontSize: { base: 'xl', md: '2xl-plus' },
  fontWeight: 'bold',
  color: 'text.title',
});

export const urlStep_description = css({
  color: 'text.body',
  fontSize: 'bodyCompact',
  lineHeight: 'supporting',
});

export const urlStep_form = css({
  display: 'grid',
  gap: '2.5',
  sm: {
    gridTemplateColumns: 'minmax(0, 1fr) auto',
    '& > :first-child': {
      // ラベル・入力・補足を同じ行の構造で保ち、ボタンを入力と揃える。
      display: 'grid',
      gridTemplateRows: 'subgrid',
      gridColumn: '1',
      gridRow: 'span 3',
      '&:has([role="alert"])': { gridRow: 'span 4' },
    },
  },
});

export const urlStep_submit = css({
  sm: {
    gridColumn: '2',
    gridRow: '2',
    alignSelf: 'center',
    minW: '28',
  },
});

export const urlStep_divider = css({
  borderColor: 'border.paper',
});

export const urlStep_manual = css({
  display: 'flex',
  flexDirection: { base: 'column', sm: 'row' },
  alignItems: { base: 'flex-start', sm: 'center' },
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  gap: '2',
  color: 'text.body',
  fontSize: 'sm',
});

// 自動解析エラーバナー
export const urlStep_autoParseError = css({
  display: 'flex',
  alignItems: 'flex-start',
  gap: '2',
  bg: 'bg.error',
  color: 'error.textDark',
  py: '3',
  px: '4',
  borderRadius: 'lg',
  fontSize: 'sm',
  lineHeight: 'normal',
  _focus: { outline: 'focusRing', outlineOffset: '0.5' },
  '& > svg': { flexShrink: '0' },
});

// 自動解析ローディング
export const urlStep_loading = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '3',
  py: '4',
  color: 'text.secondary',
  fontSize: 'sm',
});

// スピナーアニメーション
export const urlStep_spinner = css({
  animation: 'spin',
});

// フォームカード（手動登録に統一: maxW 800px, レスポンシブ）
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

// ソース情報バナー
export const form_sourceBanner = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  bg: 'primary.50',
  px: '4',
  py: '3',
  borderRadius: 'lg',
  fontSize: 'sm',
});

export const form_sourceLabel = css({
  color: 'primary.text',
  fontWeight: 'medium',
});

export const form_sourceLink = css({
  color: 'primary.700',
  fontSize: 'xs',
  textDecoration: 'underline',
  display: 'flex',
  alignItems: 'center',
  gap: '1',
  _hover: {
    color: 'primary.800',
  },
});

// フッター区切り線
export const form_divider = css({
  borderStyle: 'none',
  borderTopStyle: 'solid',
  borderTopWidth: 'hairline',
  borderTopColor: 'gray.200',
  m: '0',
});

// セクション見出し
export const form_sectionTitle = css({
  fontSize: 'sm',
  fontWeight: 'medium',
  color: 'text.title',
});

// インポート済み情報セクション
export const form_infoSection = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '4',
});

// 手動入力セクション
export const form_manualSection = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '6',
});

// フィールド行（2カラム）
export const form_fieldRow = css({
  display: 'flex',
  gap: '6',
  flexDirection: 'column',
  sm: {
    flexDirection: 'row',
  },
  '& > *': {
    flex: '1',
    minW: '0',
  },
});

// readOnly フィールドの視覚的区別
export const form_readonlyField = css({
  position: 'relative',
});

export const form_readonlyIcon = css({
  position: 'absolute',
  right: '3',
  top: '[50%]',
  transform: '[translateY(-50%)]',
  color: 'text.placeholder',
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

// 右側フィールド群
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

// チップ群
export const form_chips = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '2',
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

// フィールドコンテナ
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

// 著作権注意メッセージ
export const form_notice = css({
  display: 'flex',
  alignItems: 'flex-start',
  gap: '2',
  fontSize: 'xs',
  color: 'text.secondary',
  lineHeight: 'relaxed',
});

export const form_noticeIcon = css({
  flexShrink: '0',
  mt: '0.5',
  color: 'text.placeholder',
});

export const reviewSection_headingRow = css({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '2',
});

export const reviewSection_intro = css({
  display: 'grid',
  gap: '1',
});

export const reviewSection_hint = css({
  color: 'text.secondary',
  fontSize: 'sm',
});

export const reviewSection_fieldState = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '1',
  flexWrap: 'wrap',
});

export const reviewSection_ranges = css({
  display: 'grid',
  gap: '6',
  lg: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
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
