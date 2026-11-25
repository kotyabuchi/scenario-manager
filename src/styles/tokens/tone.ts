/**
 * 画面全体のトーン（ニュートラル＋アクセント）の調整値
 *
 * 背景・面・境界線・本文色などの「ニュートラル」は、ここの値から OKLCH で生成する。
 * 見た目を調整したいときは **このファイルの `TONES` だけ** を変えればよい
 * （`colorValues.ts` の `mist` / `accent` と、それを参照する semantic トークンに自動で反映される）。
 *
 * - `hue`          : ニュートラルの色相。155 = 淡い緑。240 前後にすると青灰になる
 * - `chromaScale`  : ニュートラルの彩度の倍率。緑は青より色を強く感じるため 0.5 に下げている
 * - `lightLift`    : 明るい色（明度 `liftFrom` 以上）を白へ寄せる割合。0.2 = 白との差を2割詰める
 * - `liftFrom`     : `lightLift` を効かせる明度の下限。文字色（暗い色）の明度は変えない
 * - `accent`       : 主ボタン・選択中・チェック・スライダーの色。彩度倍率の影響は受けない
 * - `scrollbarThumb`: スクロールバーのつまみの色（base トークンへの参照）
 *
 * `green` が既定のトーン。`blue` は最初のモック（青灰＋濃紺）の値で、
 * `<html data-panda-theme="blue">` のときだけ切り替える（`toneThemes`）。
 * 経緯と各値の決め方は `docs/redegins/green-tone-design.md` を参照。
 */
export const TONES = {
  green: {
    label: '緑',
    hue: 155,
    chromaScale: 0.5,
    lightLift: 0.2,
    liftFrom: 0.7,
    accent: {
      hue: 155,
      chroma: 0.055,
      /** 通常・ホバー・押下の明度 */
      lightness: { default: 0.38, hover: 0.33, active: 0.29 },
    },
    scrollbarThumb: '{colors.green.500}',
  },
  blue: {
    label: '青',
    hue: 240,
    chromaScale: 1,
    lightLift: 0,
    liftFrom: 0.7,
    accent: {
      hue: 260,
      chroma: 0.0462,
      // モックの濃紺（#2c3a52）とそのホバー（#24324a）
      lightness: { default: 0.347, hover: 0.316, active: 0.29 },
    },
    // 緑の green.500 と同じ明度・彩度で、色相だけ青にしたもの
    scrollbarThumb: '{colors.blue.500}',
  },
} as const;

type Tone = (typeof TONES)[keyof typeof TONES];
type ToneName = keyof typeof TONES;

/** 既定のトーン（data-tone が無いときの色） */
export const DEFAULT_TONE: ToneName = 'green';

/**
 * ニュートラルの基準ランプ（調整前の明度 L・彩度 C）
 *
 * モック（青灰版）で役割ごとに決めた値。キーは明るい順の段階名で、
 * 用途は semanticTokens 側で割り当てる（ここでは意味を持たせない）。
 */
const MIST_BASE = {
  0: [0.984, 0.0034], // 最も明るい面（カード）
  25: [0.977, 0.0059], // サイドメニュー
  50: [0.962, 0.0076], // 一段沈んだ面（補助ボタン・情報タイル）
  75: [0.942, 0.0101], // タグ・ホバー面
  100: [0.92, 0.0136], // 件数バッジ・選択中のメニュー項目
  150: [0.891, 0.0144], // ページ背景（パネル bg.panel が背景とカードの中間に来る明るさ）
  200: [0.892, 0.0154], // 面の境界線
  300: [0.819, 0.0236], // ホバー時の境界線
  400: [0.775, 0.026], // 未チェックのチェックボックス枠
  450: [0.749, 0.0277], // ホバー下線
  600: [0.51, 0.0322], // 補足テキスト
  700: [0.395, 0.0359], // 弱めの本文
  800: [0.347, 0.0462], // 本文
  900: [0.221, 0.0347], // 見出し
} as const;

const round = (value: number, digits: number) => Number(value.toFixed(digits));

const toOklch = (lightness: number, chroma: number, hue: number) =>
  `oklch(${round(lightness, 3)} ${round(chroma, 4)} ${hue})`;

type MistStep = keyof typeof MIST_BASE;
type AccentStep = 500 | 600 | 700;

/** トーンからニュートラルランプの色（段階 → OKLCH 文字列）を求める */
const buildMist = (tone: Tone) =>
  Object.fromEntries(
    Object.entries(MIST_BASE).map(([step, [lightness, chroma]]) => {
      const lifted =
        lightness < tone.liftFrom
          ? lightness
          : lightness + (1 - lightness) * tone.lightLift;
      return [step, toOklch(lifted, chroma * tone.chromaScale, tone.hue)];
    }),
  ) as Record<`${MistStep}`, string>;

/** トーンからアクセント色（通常・ホバー・押下）を求める */
const buildAccent = (tone: Tone): Record<AccentStep, string> => {
  const { hue, chroma, lightness } = tone.accent;
  return {
    500: toOklch(lightness.default, chroma, hue),
    600: toOklch(lightness.hover, chroma, hue),
    700: toOklch(lightness.active, chroma, hue),
  };
};

const toTokens = <K extends string | number>(values: Record<K, string>) =>
  Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, { value }]),
  ) as Record<K, { value: string }>;

/** 既定トーンのニュートラルランプ（PandaCSS の token 形式） */
export const mistColorValues = toTokens(buildMist(TONES[DEFAULT_TONE]));

/** 既定トーンのアクセント色（PandaCSS の token 形式） */
export const accentColorValues = toTokens(buildAccent(TONES[DEFAULT_TONE]));

/**
 * 既定以外のトーン（PandaCSS の `themes` 用）
 *
 * semantic トークンは `var(--colors-mist-*)` / `var(--colors-accent-*)` を参照しているため、
 * `<html data-panda-theme="blue">` で base の mist / accent を差し替えるだけで画面全体の色が切り替わる。
 * mist / accent から作っていない色（スクロールバー）は semantic トークンを直接差し替える。
 */
export const toneThemes = Object.fromEntries(
  (Object.keys(TONES) as ToneName[])
    .filter((name) => name !== DEFAULT_TONE)
    .map((name) => [
      name,
      {
        tokens: {
          colors: {
            mist: toTokens(buildMist(TONES[name])),
            accent: toTokens(buildAccent(TONES[name])),
          },
        },
        semanticTokens: {
          colors: {
            scrollbar: { thumb: { value: TONES[name].scrollbarThumb } },
          },
        },
      },
    ]),
);

export type { ToneName };
