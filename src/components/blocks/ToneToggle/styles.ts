import { css } from '@/styled-system/css';

export const root = css({
  display: 'flex',
  alignItems: 'center',
  gap: '1.5',
  m: '0',
  p: '0',
  border: 'none',
});

// 見出しは読み上げ用。見た目はパレットのアイコンで示す
export const legend = css({
  srOnly: true,
});

// スマホのヘッダーは幅に余裕がないため、アイコンは md 以上だけ出す
export const icon = css({
  display: 'none',
  md: { display: 'block' },
  flexShrink: '0',
  color: 'text.secondary',
});
