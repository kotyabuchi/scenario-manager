import { css, cva } from '@/styled-system/css';

// ========================================
// リンクアイテム
// ========================================
export const linkItem = css({
  display: 'flex',
  alignItems: 'center',
  position: 'relative',
  gap: '3.5',
  py: '3.5',
  px: '4',
  bg: 'bg.card',
  borderRadius: '3xl-minus',
  transitionProperty: 'common',
  transitionDuration: 'fast',
  _hover: {
    bg: 'bg.cardHover',
  },
});

export const linkItem_icon = cva({
  base: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    w: '11',
    h: '11',
    borderRadius: 'xl-plus',
    flexShrink: '0',
  },
  variants: {
    linkType: {
      discord: {
        bg: 'purple.subtle',
        color: 'purple.default',
      },
      ccfolia: {
        bg: 'info.subtle',
        color: 'info.default',
      },
      other: {
        bg: 'bg.sunken',
        color: 'text.secondary',
      },
    },
  },
});

export const linkItem_content = css({
  flex: '1',
  minW: '0',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5',
});

export const linkItem_label = css({
  fontSize: 'md',
  fontWeight: 'semibold',
  color: 'text.body',
  lineHeight: 'tight',
  overflowWrap: 'anywhere',
  _after: { content: '""', position: 'absolute', inset: '0' },
  _hover: { textDecoration: 'underline' },
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
});

export const linkItem_meta = css({
  fontSize: 'sm',
  color: 'text.secondary',
  overflowWrap: 'anywhere',
});

export const linkItem_external = css({
  flexShrink: '0',
  color: 'text.secondary',
});

export const linkItem_actions = css({
  position: 'relative',
  zIndex: 'raised',
  display: 'flex',
  alignItems: 'center',
  gap: '1',
  flexShrink: '0',
});

// ========================================
// 削除確認（インライン）
// ========================================
export const deleteConfirm = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
  p: '3',
  bg: 'error.subtle',
  borderRadius: 'lg',
  borderWidth: 'hairline',
  borderStyle: 'solid',
  borderColor: 'border.error',
});

export const deleteConfirm_text = css({
  flex: '1',
  fontSize: 'xs',
  color: 'error.text',
  fontWeight: 'medium',
});

export const deleteConfirm_actions = css({
  display: 'flex',
  alignItems: 'center',
  gap: '1',
  flexShrink: '0',
});

// ========================================
// リンクフォーム（Batch 2 用に先行定義）
// ========================================
export const linkForm_field = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1.5',
});

export const linkForm_label = css({
  display: 'flex',
  alignItems: 'center',
  gap: '1',
  fontSize: 'sm',
  fontWeight: 'medium',
  color: 'text.body',
});

export const linkForm_optionalBadge = css({
  fontSize: 'xs',
  fontWeight: 'normal',
  color: 'text.secondary',
});
