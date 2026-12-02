import { defineTokens } from '@pandacss/dev';

/**
 * Panda の既定の文字サイズの段（xs〜9xl）に足す段。
 * 一覧の面の見出し（26px）と詳細の見出し（32px）に使う。
 */
export const fontSizes = defineTokens.fontSizes({
  '2xl-plus': { value: '1.625rem' },
  '3xl-plus': { value: '2rem' },
});
