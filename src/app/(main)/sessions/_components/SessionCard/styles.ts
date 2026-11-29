import { css, cva } from '@/styled-system/css';

export const myCard = css({
  w: 'full',
  display: 'flex',
  minW: '0',
  bg: 'card.bg',
  borderWidth: 'hairline',
  borderStyle: 'solid',
  borderColor: 'lightGreen.border',
  borderRadius: '2xl',
  shadow: 'card.default',
  cursor: 'pointer',
  transitionProperty: 'common',
  transitionDuration: 'normal',
  _hover: {
    shadow: 'card.hover',
    transform: '[translateY(-2px)]',
  },
});

export const myCard_selected = css({
  bg: 'primary.subtleHover',
  borderColor: 'border.focus',
  boxShadow: 'card.hover',
});

export const myCard_content = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2.5',
  p: '3',
  flex: '1',
  minW: '0',
});
export const myCard_system = css({
  display: 'block',
  fontSize: 'xs',
  fontWeight: 'medium',
  color: 'primary.text',
  mb: '1',
  overflowWrap: 'anywhere',
});
export const myCard_title = css({
  fontSize: '[17px]',
  fontWeight: 'semibold',
  lineHeight: 'normal',
  color: 'text.title',
  overflowWrap: 'anywhere',
});
export const myCard_meta = css({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '1.5',
  mt: '2',
  fontSize: 'xs',
  color: 'text.secondary',
});
export const myCard_role = css({
  borderRadius: 'full',
  bg: 'button.subtleBg',
  color: 'text.secondary',
  px: '2',
  py: '0.5',
  fontSize: 'xs',
});
export const myCard_extra = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '1',
});
export const myCard_schedule = css({
  display: 'flex',
  alignItems: 'flex-end',
  gap: '2',
  color: 'primary.text',
  fontSize: 'sm',
  mt: 'auto',
  minW: '0',
  '& > svg': { flexShrink: '0', color: 'icon.default', mb: '0.5' },
});
export const myCard_divider = css({
  border: 'none',
  borderTopWidth: 'hairline',
  borderTopStyle: 'solid',
  borderTopColor: 'border.subtle',
  m: '0',
});
export const myCard_footer = css({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '2',
  minW: '0',
});
export const myCard_action = css({
  display: 'inline-flex',
  gap: '1',
  alignItems: 'center',
  fontSize: 'xs',
  color: 'primary.text',
  textDecoration: 'underline',
  textUnderlineOffset: '4px',
  ml: 'auto',
});
export const myCard_phase = cva({
  base: {
    borderRadius: 'full',
    px: '2',
    py: '1',
    fontSize: 'xs',
    fontWeight: 'medium',
  },
  variants: {
    phase: {
      RECRUITING: { bg: 'primary.subtle', color: 'primary.text' },
      PREPARATION: { bg: 'primary.subtleHover', color: 'primary.text' },
      IN_PROGRESS: { bg: 'info.subtle', color: 'info.text' },
      COMPLETED: { bg: 'button.subtleBg', color: 'text.secondary' },
      CANCELLED: { bg: 'error.subtle', color: 'error.text' },
    },
  },
});
