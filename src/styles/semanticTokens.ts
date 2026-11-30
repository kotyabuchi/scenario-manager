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
      // 一段沈んだ面（補助ボタン・情報タイル）
      sunken: { value: '{colors.mist.50}' },
      // 控えめな面（タグ・チップ）
      subtle: { value: '{colors.mist.75}' },
      // 件数バッジなど、面より一段濃い小さな地
      muted: { value: '{colors.mist.100}' },
      // 行・項目のホバー（下地に白を重ねる。要素は動かさない）
      hover: { value: '{colors.whiteA.45}' },
      // 入力フィールド背景
      input: { value: '{colors.gray.100}' },
      // エラー入力背景
      error: { value: '{colors.red.50}' },
      // 成功/選択状態背景
      success: { value: '{colors.green.50}' },
      // 警告背景
      warning: { value: '{colors.yellow.100}' },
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
      // タイトル・見出し
      title: { value: '{colors.mist.900}' },
      // 本文・ラベル（タイトルより一段淡く）
      body: { value: '{colors.mist.800}' },
      // サブテキスト・補足
      secondary: { value: '{colors.mist.600}' },
      // プレースホルダー・無効テキスト
      placeholder: { value: '{colors.gray.500}' },
      // 白テキスト（濃い背景上）
      white: { value: '{colors.white}' },
      // エラーテキスト
      error: { value: '{colors.red.500}' },
      // 成功テキスト
      success: { value: '{colors.green.800}' },
    },

    // ========================================
    // プライマリ（ブランド色 = green のセマンティックエイリアス）
    // base は colors.green。primary.50-900 は緑スケールの別名、
    // primary.default/hover/... は役割。コンポーネントは primary.* を参照する。
    // ========================================
    primary: {
      50: { value: '{colors.green.50}' },
      100: { value: '{colors.green.100}' },
      200: { value: '{colors.green.200}' },
      300: { value: '{colors.green.300}' },
      400: { value: '{colors.green.400}' },
      500: { value: '{colors.green.500}' },
      600: { value: '{colors.green.600}' },
      700: { value: '{colors.green.700}' },
      800: { value: '{colors.green.800}' },
      900: { value: '{colors.green.900}' },
      // 塗りの主役割（主ボタン・選択中・チェック）は深緑のアクセント。淡い地(50-200)は従来の緑
      default: { value: '{colors.accent.500}' },
      hover: { value: '{colors.accent.600}' },
      active: { value: '{colors.accent.700}' },
      subtle: { value: '{colors.green.100}' },
      subtleHover: { value: '{colors.green.50}' },
      text: { value: '{colors.green.800}' },
      textOnPrimary: { value: '{colors.white}' },
    },

    // ========================================
    // エラー（赤）
    // ========================================
    error: {
      default: { value: '{colors.red.500}' },
      hover: { value: '{colors.red.600}' },
      subtle: { value: '{colors.red.100}' },
      subtleHover: { value: '{colors.red.50}' },
      text: { value: '{colors.red.600}' },
      textDark: { value: '{colors.red.800}' },
      textOnError: { value: '{colors.white}' },
    },

    // ========================================
    // 警告（イエロー）
    // ========================================
    warning: {
      default: { value: '{colors.yellow.500}' },
      hover: { value: '{colors.yellow.600}' },
      subtle: { value: '{colors.yellow.100}' },
      text: { value: '{colors.yellow.800}' },
    },

    // ========================================
    // 情報（青）
    // ========================================
    info: {
      default: { value: '{colors.info.500}' },
      subtle: { value: '{colors.info.100}' },
      text: { value: '{colors.info.800}' },
    },

    // ========================================
    // パープル（ツールのバッジなど）
    // ========================================
    purple: {
      default: { value: '{colors.purple.500}' },
      subtle: { value: '{colors.purple.100}' },
    },

    // ========================================
    // ボーダー
    // ========================================
    border: {
      strong: { value: '{colors.mist.900}' },
      default: { value: '{colors.gray.300}' },
      // パネル面の内側のヘアライン
      panel: { value: '{colors.whiteA.50}' },
      subtle: { value: '{colors.gray.200}' },
      // 面（カード・条件カード・検索欄）の 1px 境界線
      paper: { value: '{colors.mist.200}' },
      // 面のホバー時・強調時の境界線
      paperStrong: { value: '{colors.mist.300}' },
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
      error: { value: '{colors.red.500}' },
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
      default: { value: '{colors.gray.500}' },
      muted: { value: '{colors.gray.400}' },
      white: { value: '{colors.white}' },
      primary: { value: '{colors.green.500}' },
      idea: { value: '{colors.yellow.vivid}' },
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
      destructiveBg: { value: '{colors.red.500}' },
      destructiveBgHover: { value: '{colors.red.600}' },
      destructiveText: { value: '{colors.white}' },
      // Disabled Button
      disabledBg: { value: '{colors.gray.200}' },
      disabledText: { value: '{colors.gray.400}' },
      // Ghost Button
      ghostText: { value: '{colors.mist.600}' },
      ghostTextHover: { value: '{colors.mist.800}' },
    },

    // ========================================
    // チップ/タグ
    // ========================================
    chip: {
      // Label (グレー)
      labelBg: { value: '{colors.mist.75}' },
      labelText: { value: '{colors.mist.600}' },
      // Outline
      outlineBg: { value: '{colors.white}' },
      outlineBorder: { value: '{colors.mist.300}' },
      outlineText: { value: '{colors.gray.500}' },
    },

    // ========================================
    // 入力フィールド
    // ========================================
    input: {
      bg: { value: '{colors.mist.75}' },
      bgHover: { value: '{colors.mist.100}' },
      bgDisabled: { value: '{colors.gray.200}' },
      bgError: { value: '{colors.red.50}' },
      bgReadonly: { value: '{colors.gray.50}' },
      text: { value: '{colors.mist.800}' },
      placeholder: { value: '{colors.mist.600}' },
      label: { value: '{colors.gray.700}' },
      errorBorder: { value: '{colors.red.500}' },
    },

    // ========================================
    // スライダー
    // ========================================
    slider: {
      track: { value: '{colors.mist.200}' },
      fill: { value: '{colors.accent.500}' },
      thumb: { value: '{colors.white}' },
      valueText: { value: '{colors.accent.500}' },
    },

    // ========================================
    // チェックボックス/ラジオ/スイッチ
    // ========================================
    toggle: {
      uncheckedBg: { value: '{colors.white}' },
      // 未チェックのチェックボックスの枠
      uncheckedBorder: { value: '{colors.mist.400}' },
      checkedBg: { value: '{colors.accent.500}' },
    },

    // ========================================
    // ドロップダウン/メニュー
    // ========================================
    menu: {
      bg: { value: '{colors.white}' },
      itemBgHover: { value: '{colors.gray.50}' },
      itemBgSelected: { value: '{colors.green.50}' },
      itemText: { value: '{colors.gray.800}' },
      itemTextSelected: { value: '{colors.green.500}' },
    },

    // ========================================
    // タブ
    // ========================================
    tab: {
      bg: { value: '{colors.white}' },
    },

    // ========================================
    // バッジ
    // ========================================
    badge: {
      successBg: { value: '{colors.green.100}' },
      successText: { value: '{colors.green.800}' },
      warningBg: { value: '{colors.yellow.100}' },
      warningText: { value: '{colors.yellow.800}' },
      errorBg: { value: '{colors.red.100}' },
      errorText: { value: '{colors.red.800}' },
      neutralBg: { value: '{colors.gray.100}' },
      neutralText: { value: '{colors.gray.700}' },
      // ロールバッジ（白テキスト10pxでWCAG 4.5:1を確保するため700番台を使用）
      keeperBg: { value: '{colors.green.700}' },
      playerBg: { value: '{colors.blue.700}' },
      spectatorBg: { value: '{colors.gray.600}' },
    },

    // ========================================
    // アバター
    // ========================================
    avatar: {
      bg: { value: '{colors.green.100}' },
      icon: { value: '{colors.green.500}' },
    },

    // ========================================
    // スケルトン
    // ========================================
    skeleton: {
      base: { value: '{colors.gray.200}' },
    },

    // ========================================
    // ダイアログ
    // ========================================
    dialog: {
      bg: { value: '{colors.mist.0}' },
      title: { value: '{colors.gray.800}' },
      content: { value: '{colors.gray.800}' },
    },

    // ========================================
    // カード
    // ========================================
    card: {
      bg: { value: '{colors.mist.0}' },
    },

    // ========================================
    // サイドメニュー（PCグローバルナビ）
    // ========================================
    sideMenu: {
      bg: { value: '{colors.mist.25}' },
      brand: { value: '{colors.accent.500}' },
      activeItemBg: { value: '{colors.mist.100}' },
      activeItemText: { value: '{colors.mist.900}' },
      activeItemIcon: { value: '{colors.mist.900}' },
      inactiveItemText: { value: '{colors.mist.800}' },
      inactiveItemIcon: { value: '{colors.mist.800}' },
      itemBgHover: { value: '{colors.mist.75}' },
    },

    // ========================================
    // スクロールバー
    // ========================================
    scrollbar: {
      track: { value: '{colors.transparent}' },
      // 配色ごとの値は tone.ts の TONES が持つ（青の配色では themes で差し替える）
      thumb: { value: TONES[DEFAULT_TONE].scrollbarThumb },
    },

    // ========================================
    // ダッシュボード
    // ========================================
    hero: {
      gradient: {
        from: { value: '{colors.green.700}' },
        to: { value: '{colors.green.600}' },
      },
      glass: {
        bg: { value: '{colors.overlay.10}' },
        surface: { value: '{colors.whiteA.10}' },
        border: { value: '{colors.whiteA.20}' },
        text: { value: '{colors.whiteA.90}' },
      },
    },
    notice: {
      bg: { value: '{colors.info.50}' },
      border: { value: '{colors.info.200}' },
    },
  },

  fontSizes: {
    // 省スペースのラベルに使う文字サイズ
    labelSmall: { value: '{sizes.2.5}' },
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
    multilineField: { value: '7.5rem' },
    contentWidth: {
      compact: { value: '560px' },
      standard: { value: '800px' },
      wide: { value: '1120px' },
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
    soft: { value: '{borderWidths.hairline} solid {colors.gray.100}' },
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
      default: { value: '0 8px 24px {colors.overlay.12}' },
    },
    // 入力フィールド（チェックボックス等）
    input: {
      default: { value: '0 1px 2px {colors.overlay.8}' },
    },
  },
};
