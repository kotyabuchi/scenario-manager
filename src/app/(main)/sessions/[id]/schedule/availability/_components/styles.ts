import { css } from '@/styled-system/css';

export const sectionStack = css({
  display: 'grid',
  gap: '4',
});

export const helperText = css({
  fontSize: 'xs',
  color: 'text.secondary',
});

export const timeBlockList = css({
  display: 'grid',
  gap: '2',
});

export const timeBlockListItemMain = css({
  minW: '0',
  display: 'grid',
  gap: '0.5',
});

export const timeBlockListItemSub = css({
  fontSize: 'xs',
  color: 'text.secondary',
});

export const miniButton = css({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minW: '7',
  height: '7',
  px: '2',
  borderRadius: 'md',
  bg: 'transparent',
  color: 'icon.default',
  fontSize: 'xs',
  fontWeight: 'medium',
  cursor: 'pointer',
  _hover: {
    bg: 'bg.input',
    color: 'text.body',
  },
  _disabled: {
    opacity: '[0.4]',
    cursor: 'not-allowed',
  },
  _focusVisible: {
    outline: 'focusRing',
  },
});

export const stickySummaryStrong = css({
  fontSize: 'sm',
  fontWeight: 'semibold',
  color: 'text.title',
});

export const panelEmptyMessage = css({
  borderRadius: 'xl',
  borderWidth: 'hairline',
  borderStyle: 'dashed',
  borderColor: 'border.subtle',
  bg: 'bg.sunken',
  p: '4',
  fontSize: 'sm',
  color: 'text.secondary',
});

export const timeBlockDateTime = css({
  fontSize: 'sm',
  fontWeight: 'semibold',
  color: 'text.title',
  lineHeight: '[1.3]',
});
