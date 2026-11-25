import { defineConfig } from '@pandacss/dev';

import customPreset from '@/styles/preset';
import { toneThemes } from '@/styles/tokens/tone';

export default defineConfig({
  preflight: true,
  strictTokens: true,
  strictPropertyValues: true,
  presets: ['@pandacss/preset-panda', customPreset],
  include: ['./src/**/*.{js,jsx,ts,tsx}', './stories/**/*.{js,jsx,ts,tsx}'],
  jsxFramework: 'react', // or 'solid' or 'vue'
  outdir: 'styled-system',
  // Storybook Controls で全バリアントを使用可能にする
  // 配色の切り替え（<html data-panda-theme="blue"> 等）。全テーマを本体の CSS に含める
  themes: toneThemes,
  staticCss: {
    recipes: '*',
    themes: ['*'],
  },
});
