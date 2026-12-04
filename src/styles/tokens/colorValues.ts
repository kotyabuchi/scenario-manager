/**
 * カラーパレットの生データ（OKLCH）
 *
 * ビルドツール非依存の純データ。`colors.ts`（PandaCSS の defineTokens）と
 * Storybook のカラー一覧ストーリーの**単一ソース**として共有する。
 *
 * 設計: 全ファミリーで同一の L/C ランプを共有し、色相(H)だけ変える同一トーン。
 * 詳細・ランプ値は colors.ts のヘッダコメントを参照。
 */
import {
  accentColorValues,
  dangerColorValues,
  mistColorValues,
  statusColorValues,
} from './tone';

export const colorValues = {
  white: { value: 'oklch(1 0 0)' },

  // Mist（淡い緑のニュートラル。背景・面・境界線・本文色の土台）
  // 値は `./tone.ts` の TONE（色相・彩度倍率・明度の持ち上げ）から生成する。調整は tone.ts で行う
  mist: mistColorValues,

  // Accent（深緑。主ボタン・選択中・チェック・スライダー。semantic の primary が参照）
  // 値は `./tone.ts` の TONE.accent から生成する
  accent: accentColorValues,

  // Danger（エラー・削除の赤。主色と同じ明るさ。semantic の error が参照）
  // 値は `./tone.ts` の DANGER から生成する
  danger: dangerColorValues,

  // Status（状態のチップの地と文字。募集中・準備中・進行中・検討中・中止）
  // 値は `./tone.ts` の STATUS から生成する
  status: statusColorValues,

  // Light green surface（ほぼ白の極淡グリーン。モックのボックス内側相当。
  // 通常の green スケール=primary.50 より淡く、ボックス背景/枠に使う）
  lightGreen: {
    bg: { value: 'oklch(0.985 0.010 148)' },
    border: { value: 'oklch(0.930 0.022 148)' },
  },

  // Gray（H=265・極小彩度の青みグレー）
  gray: {
    50: { value: 'oklch(0.965 0.003 265)' },
    100: { value: 'oklch(0.935 0.006 265)' },
    200: { value: 'oklch(0.875 0.010 265)' },
    300: { value: 'oklch(0.805 0.014 265)' },
    400: { value: 'oklch(0.740 0.017 265)' },
    500: { value: 'oklch(0.674 0.019 265)' },
    700: { value: 'oklch(0.490 0.015 265)' },
    800: { value: 'oklch(0.400 0.012 265)' },
  },

  // Green: ブランドグリーン（基準。500=#68A872 相当・H=148）。semantic の primary が参照
  green: {
    50: { value: 'oklch(0.965 0.018 148)' },
    100: { value: 'oklch(0.935 0.032 148)' },
    200: { value: 'oklch(0.875 0.055 148)' },
    300: { value: 'oklch(0.805 0.075 148)' },
    500: { value: 'oklch(0.674 0.103 148)' },
    600: { value: 'oklch(0.585 0.097 148)' },
    700: { value: 'oklch(0.490 0.082 148)' },
    800: { value: 'oklch(0.400 0.064 148)' },
  },

  // Red（H=20）
  red: {
    50: { value: 'oklch(0.965 0.018 20)' },
    100: { value: 'oklch(0.935 0.032 20)' },
    500: { value: 'oklch(0.674 0.103 20)' },
  },

  // Orange（H=62）
  orange: {
    100: { value: 'oklch(0.935 0.032 62)' },
    200: { value: 'oklch(0.875 0.055 62)' },
    400: { value: 'oklch(0.740 0.092 62)' },
    500: { value: 'oklch(0.674 0.103 62)' },
    600: { value: 'oklch(0.585 0.097 62)' },
  },

  // Blue（H=245）
  blue: {
    200: { value: 'oklch(0.875 0.055 245)' },
    500: { value: 'oklch(0.674 0.103 245)' },
  },

  // Info（H=255）
  info: {
    100: { value: 'oklch(0.935 0.032 255)' },
    500: { value: 'oklch(0.674 0.103 255)' },
  },

  // Purple（H=312）
  purple: {
    100: { value: 'oklch(0.935 0.032 312)' },
    500: { value: 'oklch(0.674 0.103 312)' },
    800: { value: 'oklch(0.400 0.064 312)' },
  },

  // Pink（H=352）
  pink: {
    100: { value: 'oklch(0.935 0.032 352)' },
    700: { value: 'oklch(0.490 0.082 352)' },
  },

  // Overlay（黒のアルファ）
  overlay: {
    5: { value: 'oklch(0 0 0 / 0.05)' },
    8: { value: 'oklch(0 0 0 / 0.08)' },
    10: { value: 'oklch(0 0 0 / 0.10)' },
    15: { value: 'oklch(0 0 0 / 0.15)' },
    20: { value: 'oklch(0 0 0 / 0.20)' },
    25: { value: 'oklch(0 0 0 / 0.25)' },
    40: { value: 'oklch(0 0 0 / 0.40)' },
  },

  // White overlay（白のアルファ。暗背景上のガラス/オーバーレイ）
  whiteA: {
    45: { value: 'oklch(1 0 0 / 0.45)' },
    50: { value: 'oklch(1 0 0 / 0.50)' },
    60: { value: 'oklch(1 0 0 / 0.60)' },
    85: { value: 'oklch(1 0 0 / 0.85)' },
  },

  // Green shadow（green.500 のアルファ。semantic では primary 影として参照）
  greenShadow: {
    25: { value: 'oklch(0.674 0.103 148 / 0.25)' },
    30: { value: 'oklch(0.674 0.103 148 / 0.30)' },
  },

  // Green soft shadow（低彩度・やや暗めの緑。黒でなく緑寄りのカード/パネル影に使う。
  // green.500 影より彩度を落とし、面の影を統一した緑トーンにするための色）
  greenShadowSoft: {
    12: { value: 'oklch(0.55 0.06 148 / 0.12)' },
    18: { value: 'oklch(0.55 0.06 148 / 0.18)' },
  },
} as const;
