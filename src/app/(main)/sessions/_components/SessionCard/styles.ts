import { css, cva } from '@/styled-system/css';

export const publicCard = css({
  w: 'full',
  display: 'flex',
  minW: '0',
  bg: 'card.bg',
  borderWidth: '1px',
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

export const publicCard_selected = css({
  bg: 'primary.subtleHover',
  borderColor: 'border.focus',
  boxShadow: 'card.hover',
});

export const publicCard_systemBadge = css({
  alignSelf: 'flex-start',
  maxW: 'full',
  bg: 'primary.subtle',
  color: 'primary.text',
  fontSize: 'xs',
  fontWeight: 'semibold',
  px: '2.5',
  py: '1',
  borderRadius: 'md',
  truncate: true,
});

export const publicCard_content = css({
  p: '4',
  display: 'flex',
  flex: '1',
  flexDirection: 'column',
  gap: '2.5',
});

export const publicCard_title = css({
  fontSize: '[16px]',
  fontWeight: 'semibold',
  color: 'text.title',
  lineClamp: 2,
});

export const publicCard_meta = css({
  display: 'flex',
  order: '1',
  mt: 'auto',
  gap: '4',
  alignItems: 'center',
  flexWrap: 'wrap',
});

export const publicCard_metaItem = css({
  display: 'flex',
  alignItems: 'center',
  gap: '1',
  fontSize: '[13px]',
  color: 'text.secondary',
});

export const publicCard_metaIcon = css({
  w: '[14px]',
  h: '[14px]',
  color: 'icon.default',
});

export const publicCard_tags = css({
  display: 'flex',
  gap: '1.5',
  flexWrap: 'wrap',
});

export const publicCard_phaseTag = cva({
  base: {
    borderRadius: 'sm',
    h: '6',
    fontSize: '[11px]',
    fontWeight: 'medium',
    px: '[8px]',
    display: 'inline-flex',
    alignItems: 'center',
  },
  variants: {
    phase: {
      RECRUITING: {
        bg: 'green.100',
        color: 'green.600',
      },
      PREPARATION: {
        bg: 'orange.100',
        color: 'orange.600',
      },
      IN_PROGRESS: {
        bg: 'info.100',
        color: 'info.600',
      },
      COMPLETED: {
        bg: 'gray.100',
        color: 'gray.500',
      },
      CANCELLED: {
        bg: 'red.100',
        color: 'red.600',
      },
    },
  },
});

export const publicCard_tag = css({
  display: 'inline-flex',
  alignItems: 'center',
  h: '6',
  px: '[8px]',
  borderRadius: 'sm',
  fontSize: '[11px]',
  fontWeight: 'medium',
  bg: 'gray.100',
  color: 'gray.600',
});

export const publicCard_seatWarning = css({
  bg: 'red.50',
  color: 'red.600',
  fontSize: '[11px]',
  fontWeight: 'semibold',
  px: '[8px]',
  h: '6',
  borderRadius: 'sm',
  display: 'inline-flex',
  alignItems: 'center',
});

export const sessionCard_horizontal = css({
  bg: 'card.bg',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'lightGreen.border',
  borderRadius: '2xl',
  shadow: 'card.default',
  display: 'grid',
  gridTemplateColumns: {
    base: 'minmax(0, 1fr) auto',
    md: '80px minmax(0, 1fr) auto',
  },
  gap: '4',
  p: { base: '4', md: '5' },
  alignItems: 'center',
  cursor: 'pointer',
  transitionProperty: 'common',
  transitionDuration: 'normal',
  _hover: {
    shadow: 'card.hover',
    transform: '[translateY(-2px)]',
  },
});

export const sessionCard_dateArea = css({
  gridColumn: '1',
  gridRow: '1',
  w: { base: 'auto', md: '[80px]' },
  display: 'flex',
  flexDirection: { base: 'row', md: 'column' },
  alignItems: { base: 'baseline', md: 'center' },
  gap: { base: '1', md: '0' },
  flexShrink: 0,
});

export const sessionCard_month = cva({
  base: {
    fontSize: '[13px]',
  },
  variants: {
    type: {
      upcoming: {
        color: 'gray.500',
      },
      history: {
        color: 'gray.400',
      },
    },
  },
});

export const sessionCard_day = cva({
  base: {
    fontSize: { base: 'md', md: '[32px]' },
    fontWeight: 'bold',
  },
  variants: {
    type: {
      upcoming: {
        color: 'gray.800',
      },
      history: {
        color: 'gray.500',
      },
    },
  },
});

export const sessionCard_weekday = cva({
  base: {
    fontSize: '[12px]',
  },
  variants: {
    type: {
      upcoming: {
        color: 'gray.500',
      },
      history: {
        color: 'gray.400',
      },
    },
  },
});

export const sessionCard_infoArea = css({
  gridColumn: { base: '1 / -1', md: '2' },
  gridRow: { base: '2', md: '1' },
  flex: '[1]',
  minW: '0',
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
});

export const sessionCard_title = css({
  fontSize: '[16px]',
  fontWeight: 'semibold',
  color: 'text.title',
});

export const sessionCard_metaRow = css({
  display: 'flex',
  gap: '2',
  alignItems: 'center',
  flexWrap: 'wrap',
});

export const sessionCard_systemBadgeInline = css({
  bg: 'primary.subtle',
  color: 'primary.text',
  fontSize: '[11px]',
  fontWeight: 'semibold',
  borderRadius: 'md',
  py: '1',
  px: '2',
  maxW: 'full',
});

export const sessionCard_time = css({
  fontSize: '[13px]',
  color: 'gray.500',
});

export const sessionCard_players = css({
  fontSize: '[13px]',
  color: 'gray.500',
});

export const sessionCard_roleBadge = cva({
  base: {
    gridColumn: { base: '2', md: '3' },
    gridRow: '1',
    borderRadius: 'md',
    py: '1.5',
    px: '3',
    fontSize: '[12px]',
    fontWeight: 'semibold',
    flexShrink: '0',
  },
  variants: {
    role: {
      PLAYER: {
        bg: 'indigo.50',
        color: 'indigo.600',
      },
      KEEPER: {
        bg: 'orange.100',
        color: 'orange.600',
      },
      SPECTATOR: {
        bg: 'gray.100',
        color: 'gray.500',
      },
    },
  },
});

export const sessionCard_badges = css({
  display: 'flex',
  gap: '2',
  flexWrap: 'wrap',
  mt: '[4px]',
});

export const sessionCard_badge = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '1',
  px: '[8px]',
  py: '[2px]',
  fontSize: '[12px]',
  color: 'gray.500',
  bg: 'gray.100',
  borderRadius: 'sm',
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
  borderTopWidth: '1px',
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

export const publicCard_seats = css({
  fontSize: 'md',
  fontWeight: 'semibold',
  color: 'primary.text',
});
