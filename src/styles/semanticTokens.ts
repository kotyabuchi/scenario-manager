import { DEFAULT_TONE, TONES } from './tokens/tone';

export const semanticTokens = {
  colors: {
    // ========================================
    // 背景色
    // ========================================
    bg: {
      // ページ背景（淡い緑のニュートラル。tone.ts で調整）
      page: { value: '{colors.mist.150}' },
      // カード・面の背景（最も明るい面）
      card: { value: '{colors.mist.0}' },
      // カード・行のホバー時の面（カードより一段明るい白）
      cardHover: { value: '{colors.white}' },
      // パネル背景（ページ背景に白を重ねた半透明の面。中にカードを置く。背景とカードの中間の明るさ）
      panel: { value: '{colors.whiteA.45}' },
      // メイン領域の外枠を構成する明るい面
      frame: { value: '{colors.mist.25}' },
      // 手前に浮く白い面
      raised: { value: '{colors.white}' },
      // 白より一段沈んだ面（補助ボタン・情報タイル・field 型入力欄の地・読み取り専用の欄・一覧項目のホバー/キーボード強調）
      sunken: { value: '{colors.mist.50}' },
      // 控えめな面（タグ・入力欄・項目のホバー）
      subtle: { value: '{colors.mist.75}' },
      // 濃い塗りで強調する選択中の面
      selectedStrong: { value: '{colors.mist.900}' },
      // 小さなラベルや選択中の項目など、面より一段濃い地
      muted: { value: '{colors.mist.100}' },
      // 行・項目のホバー（下地に白を重ねる。要素は動かさない）
      hover: { value: '{colors.whiteA.45}' },
      // 入力フィールド背景
      input: { value: '{colors.mist.100}' },
      // 操作する部分の白い面（選択前のチェックや、つまみなど）
      control: { value: '{colors.white}' },
      // 値の範囲を示す軌道の下地
      track: { value: '{colors.mist.200}' },
      // 無効状態を示す地
      disabled: { value: '{colors.mist.200}' },
      // 読み取り専用の地
      readOnly: { value: '{colors.mist.50}' },
      // 中立の状態を示す淡いグレーの地
      neutral: { value: '{colors.mist.100}' },
      // エラー入力背景
      error: { value: '{colors.red.50}' },
      // 成功/選択状態背景
      success: { value: '{colors.green.50}' },
      // 警告背景
      warning: { value: '{colors.status.pending.bg}' },
    },

    // ========================================
    // 色みを抑えた面（白地に重ねる淡い面と濃い面、および塗りつぶし）。除外の条件などに使う
    // 画面のトーン（mist）の本文色から作り、配色の切り替えに追従させる
    // ========================================
    neutral: {
      wash: { value: 'color-mix(in oklch, {colors.mist.800} 9%, transparent)' },
      tint: {
        value: 'color-mix(in oklch, {colors.mist.800} 20%, transparent)',
      },
      solid: { value: '{colors.mist.800}' },
    },

    // ========================================
    // テキスト色
    // ========================================
    text: {
      // タイトル・見出しや、選択中の項目の文字・アイコン
      title: { value: '{colors.mist.900}' },
      // 本文・ラベルと、同じ色で表示するアイコン（タイトルより一段淡く）
      body: { value: '{colors.mist.800}' },
      // サブテキスト・補足
      secondary: { value: '{colors.mist.600}' },
      // 入力欄や中立の状態を示すラベルの文字
      neutral: { value: '{colors.mist.600}' },
      // 手前に浮く面の見出し・本文・項目の前景
      onRaised: { value: '{colors.mist.800}' },
      // プレースホルダー・無効テキスト
      placeholder: { value: '{colors.mist.500}' },
      // 白テキスト（濃い背景上）
      white: { value: '{colors.white}' },
      // エラーテキスト
      error: { value: '{colors.danger.500}' },
      // 成功テキスト
      success: { value: '{colors.status.active.text}' },
    },

    // ========================================
    // プライマリ（ブランド色 = green のセマンティックエイリアス）
    // base は colors.green。数値キーは緑スケールの別名、
    // primary.default/hover/... は役割。コンポーネントは primary.* を参照する。
    // ========================================
    primary: {
      50: { value: '{colors.green.50}' },
      100: { value: '{colors.green.100}' },
      300: { value: '{colors.green.300}' },
      500: { value: '{colors.green.500}' },
      600: { value: '{colors.green.600}' },
      700: { value: '{colors.green.700}' },
      800: { value: '{colors.green.800}' },
      // 塗りの主役割（主ボタン・選択中・チェック）は深緑のアクセント。淡い地(50-200)は従来の緑
      default: { value: '{colors.accent.500}' },
      hover: { value: '{colors.accent.600}' },
      subtle: { value: '{colors.green.100}' },
      // subtle より一段濃い地（選択中の項目の強調など）
      subtleStrong: { value: '{colors.green.200}' },
      subtleHover: { value: '{colors.green.50}' },
      text: { value: '{colors.green.800}' },
      textOnPrimary: { value: '{colors.white}' },
    },

    // ========================================
    // エラー（赤）
    // ========================================
    error: {
      default: { value: '{colors.danger.500}' },
      hover: { value: '{colors.danger.600}' },
      subtle: { value: '{colors.red.100}' },
      subtleHover: { value: '{colors.red.50}' },
      text: { value: '{colors.danger.500}' },
      textDark: { value: '{colors.danger.500}' },
    },

    // ========================================
    // 警告（イエロー）
    // ========================================
    warning: {
      default: { value: '{colors.status.pending.text}' },
      hover: { value: '{colors.status.pending.textHover}' },
      subtle: { value: '{colors.status.pending.bg}' },
      // subtle より一段濃い地（subtle の上のホバー、subtle と並べて見分ける面）
      subtleStrong: { value: '{colors.orange.200}' },
      text: { value: '{colors.status.pending.text}' },
    },

    // ========================================
    // 情報（青）
    // ========================================
    info: {
      default: { value: '{colors.status.preparing.text}' },
      subtle: { value: '{colors.status.preparing.bg}' },
      // subtle より一段濃い地（subtle と並べて見分ける面）
      subtleStrong: { value: '{colors.blue.200}' },
      text: { value: '{colors.status.preparing.text}' },
    },

    // 募集など、参加や対応を歓迎している状態
    invitation: {
      subtle: { value: '{colors.status.recruiting.bg}' },
      text: { value: '{colors.status.recruiting.text}' },
    },

    // 進行中・完了など、うまく進んでいる状態
    success: {
      subtle: { value: '{colors.status.active.bg}' },
    },

    // 中止など、取りやめた状態（エラーの赤より落ち着いた赤）
    cancelled: {
      subtle: { value: '{colors.status.cancelled.bg}' },
      text: { value: '{colors.status.cancelled.text}' },
    },

    // ========================================
    // パープル（ツールのバッジなど）
    // ========================================
    purple: {
      default: { value: '{colors.purple.500}' },
      subtle: { value: '{colors.purple.100}' },
      text: { value: '{colors.purple.800}' },
    },

    // ========================================
    // ボーダー
    // ========================================
    border: {
      strong: { value: '{colors.mist.900}' },
      default: { value: '{colors.mist.300}' },
      // パネル面の内側のヘアライン
      panel: { value: '{colors.whiteA.50}' },
      subtle: { value: '{colors.mist.200}' },
      // 面（カード・条件カード・検索欄）の 1px 境界線
      paper: { value: '{colors.mist.200}' },
      // 面のホバー時・強調時の境界線
      paperStrong: { value: '{colors.mist.300}' },
      // 未選択の操作部の輪郭
      control: { value: '{colors.mist.400}' },
      // ホバー時に出す下線の色（text-decoration-color）
      underline: { value: '{colors.mist.450}' },
      // 濃い地（主ボタン等）の上のホバー下線
      underlineOnDark: { value: '{colors.whiteA.60}' },
      // 選択中の項目に重ねる斜線の線色（mist.400 を 22% に薄めた色）
      hatch: {
        value: 'color-mix(in oklch, {colors.mist.400} 22%, transparent)',
      },
      primary: { value: '{colors.accent.500}' },
      primaryHover: { value: '{colors.accent.600}' },
      focus: { value: '{colors.accent.500}' },
      error: { value: '{colors.danger.500}' },
    },

    // ========================================
    // オーバーレイ
    // ========================================
    overlay: {
      light: { value: '{colors.whiteA.85}' },
      dark: { value: '{colors.overlay.40}' },
      backdrop: { value: '{colors.overlay.20}' },
    },

    // ========================================
    // アイコン
    // ========================================
    icon: {
      default: { value: '{colors.mist.500}' },
      muted: { value: '{colors.mist.450}' },
      white: { value: '{colors.white}' },
      primary: { value: '{colors.accent.500}' },
      // 評価済みの星
      rating: { value: '{colors.orange.400}' },
    },

    // ========================================
    // ボタン
    // ========================================
    button: {
      // Primary Button
      primaryBg: { value: '{colors.accent.500}' },
      primaryBgHover: { value: '{colors.accent.600}' },
      primaryText: { value: '{colors.white}' },
      // Secondary Button（面と同じ明るさ。ホバーで白へ）
      secondaryBg: { value: '{colors.mist.0}' },
      secondaryBgHover: { value: '{colors.white}' },
      secondaryText: { value: '{colors.mist.800}' },
      // Subtle Button
      subtleText: { value: '{colors.mist.800}' },
      // Destructive Button
      destructiveBg: { value: '{colors.danger.500}' },
      destructiveBgHover: { value: '{colors.danger.600}' },
      destructiveText: { value: '{colors.white}' },
      // Disabled Button
      disabledBg: { value: '{colors.mist.300}' },
      disabledText: { value: '{colors.mist.450}' },
      // Ghost Button
      ghostText: { value: '{colors.mist.600}' },
      ghostTextHover: { value: '{colors.mist.800}' },
    },

    // ========================================
    // スクロールバー
    // ========================================
    scrollbar: {
      track: { value: '{colors.transparent}' },
      // 配色ごとの値は tone.ts の TONES が持つ（青の配色では themes で差し替える）
      thumb: { value: TONES[DEFAULT_TONE].scrollbarThumb },
    },
  },

  fontSizes: {
    // 省スペースのラベルに使う文字サイズ
    labelSmall: { value: '{sizes.2.5}' },
    bodyCompact: { value: '{fontSizes.sm-plus}' },
    supporting: { value: '{fontSizes.xs-plus}' },
  },

  lineHeights: {
    supporting: { value: '{lineHeights.relaxed-plus}' },
  },

  radii: {
    control: {
      xs: { value: '{radii.lg-plus}' },
      sm: { value: '{radii.xl}' },
      md: { value: '{radii.xl-plus}' },
      lg: { value: '{radii.2xl}' },
    },
    segment: {
      xs: { value: 'calc({radii.control.xs} + {spacing.1})' },
      sm: { value: 'calc({radii.control.sm} + {spacing.1})' },
      md: { value: 'calc({radii.control.md} + {spacing.1})' },
      lg: { value: 'calc({radii.control.lg} + {spacing.1})' },
    },
  },

  sizes: {
    control: {
      xs: { value: '{sizes.9}' },
      sm: { value: '{sizes.10}' },
      md: { value: '{sizes.11}' },
      lg: { value: '{sizes.12.5}' },
    },
    formField: { value: '{sizes.12}' },
    multilineField: { value: '7.5rem' },
    thumbnail: {
      width: { value: '220px' },
      height: { value: '150px' },
    },
    contentWidth: {
      compact: { value: '560px' },
      form: { value: '720px' },
      standard: { value: '800px' },
      wide: { value: '1120px' },
    },
    dialogWidth: {
      sm: { value: '27.5rem' },
      md: { value: '37.5rem' },
      lg: { value: '47.5rem' },
    },
    popoverMaxHeight: { value: '300px' },
    // PC（lg以上）でメイン領域が使えるビューポート高。
    // アプリ外枠の上下余白（spacing.6 ×2）・DesktopHeader の高さ（sizes.14）・ヘッダー下の間隔（spacing.5）を除く。
    // ペイン内でスクロールさせる画面（シナリオ・セッションの2ペイン）が画面に収める高さに使う
    desktopContentHeight: {
      value: 'calc(100dvh - {spacing.6} * 2 - {sizes.14} - {spacing.5})',
    },
    // PC で一覧の横に常設するサイドパネル（絞り込みなど）の幅（312px）
    sidePanelWidth: { value: '19.5rem' },
    // ホームなど、一覧の横に置く補助の面の幅（380px）
    asideColumnWidth: { value: '23.75rem' },
    // スクロールバーの幅（globals.css の ::-webkit-scrollbar と ScrollArea のマスク除外幅で共有）
    scrollbar: { value: '16px' },
    // つまみをトラックの端から離す透明な余白（globals.css の thumb の border）。
    // 見た目の位置を揃えるとき（例: 面の端からつまみまで 6px）はこの分を差し引く
    scrollbarThumbInset: { value: '3px' },
  },

  opacity: {
    disabled: { value: '0.5' },
    hover: { value: '0.8' },
    muted: { value: '0.3' },
  },

  borders: {
    focusRing: { value: '{borderWidths.thin} solid {colors.accent.500}' },
    soft: { value: '{borderWidths.hairline} solid {colors.mist.100}' },
    pending: { value: '{borderWidths.hairline} dashed {colors.mist.400}' },
  },

  shadows: {
    // ========================================
    // 汎用シャドウ
    // ========================================
    sm: {
      value: '0 1px 2px {colors.overlay.5}',
    },
    md: {
      value: '0 1px 3px {colors.overlay.10}',
    },
    xl: {
      value: '0 8px 16px {colors.overlay.15}',
    },
    selectedHalo: {
      value:
        '0 0 0 3px color-mix(in oklch, {colors.green.500} 8%, transparent)',
    },

    // ========================================
    // コンポーネント別シャドウ
    // ========================================
    // ボタン
    button: {
      primary: { value: '0 2px 4px {colors.greenShadow.25}' },
      primaryHover: { value: '0 4px 14px {colors.greenShadow.30}' },
    },
    // カード（影の色は緑寄りに統一。強さは default/hover で変える）
    card: {
      default: { value: '0 4px 16px {colors.greenShadowSoft.12}' },
      hover: { value: '0 8px 24px {colors.greenShadowSoft.18}' },
    },
    // ヘッダー
    header: {
      default: { value: '0 2px 8px {colors.overlay.5}' },
    },
    // サブヘッダー（グローバルヘッダー直下のパネル用、下方向のみの影）
    subHeader: {
      default: { value: '0 4px 8px -4px {colors.overlay.8}' },
    },
    // ドロップダウン/メニュー
    menu: {
      default: { value: '0 4px 16px {colors.overlay.8}' },
    },
    // ダイアログ
    dialog: {
      default: { value: '0 30px 80px {colors.overlay.25}' },
    },
    // 入力フィールド（チェックボックス等）
    input: {
      default: { value: '0 1px 2px {colors.overlay.8}' },
    },
  },
};
