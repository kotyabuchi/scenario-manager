import { css, cx } from '@/styled-system/css';
import { hatchSelected, underlineLabel } from '@/styles/interaction';

const cardContainer = css({
  position: 'relative',
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr)',
  alignItems: 'start',
  gap: { base: '3', sm: '4' },
  p: { base: '3', sm: '3.5' },
  pr: { sm: '5' },
  borderRadius: '6',
  bg: 'card.bg',
  color: 'text.body',
  shadow: 'card.default',
  transitionProperty: '[background-color, box-shadow]',
  transitionDuration: 'fast',
  transitionTimingFunction: 'default',
  _hover: { bg: 'bg.cardHover', shadow: 'card.hover' },
  _focusVisibleWithin: { outline: 'focusRing', outlineOffset: '[2px]' },
});

export const card_container = (isSelected: boolean) =>
  cx('group', cardContainer, isSelected && hatchSelected);

const cardDate = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.5',
  w: { base: '14', sm: '[72px]' },
  h: '20',
  borderRadius: '4.5',
  bg: 'bg.subtle',
  fontSize: '[13px]',
  lineHeight: 'tight',
});

const cardDatePending = css({
  bg: 'transparent',
  borderWidth: '1px',
  borderStyle: 'dashed',
  borderColor: 'border.subtle',
  color: 'text.secondary',
});

export const card_date = (isPending: boolean) =>
  cx(cardDate, isPending && cardDatePending);

export const card_dateAccessible = css({ srOnly: true });

export const card_dateCaption = css({ fontSize: '[11px]' });

export const card_dateDay = css({
  fontSize: '2xl',
  fontWeight: 'semibold',
  lineHeight: 'none',
  fontVariantNumeric: 'tabular-nums',
});

export const card_body = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1.5',
});

export const card_badges = css({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '2',
  fontSize: '[12px]',
});

export const card_system = css({
  px: '2',
  py: '0.5',
  borderRadius: '2',
  bg: 'bg.subtle',
  fontWeight: 'semibold',
  overflowWrap: 'anywhere',
});

export const card_beginner = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '1',
  whiteSpace: 'nowrap',
  fontWeight: 'semibold',
  color: 'text.success',
});

export const card_phase = css({ marginInlineStart: 'auto' });

export const card_title = css({
  color: 'text.title',
  fontSize: '[17px]',
  fontWeight: 'bold',
  lineHeight: 'snug',
  overflowWrap: 'anywhere',
});

const cardLink = css({
  _after: {
    content: '""',
    position: 'absolute',
    inset: '0',
    borderRadius: '6',
    cursor: 'pointer',
  },
  _focusVisible: { outline: 'none' },
});

export const card_link = cx(cardLink, underlineLabel);

export const card_description = css({
  lineClamp: 2,
  fontSize: '[13px]',
  lineHeight: '[1.6]',
  overflowWrap: 'anywhere',
});

export const card_metadata = css({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  columnGap: '3.5',
  rowGap: '1.5',
  color: 'text.secondary',
  fontSize: '[13px]',
});

export const card_keeper = css({
  display: 'flex',
  alignItems: 'center',
  gap: '1.5',
  overflowWrap: 'anywhere',
});

export const card_keeperInitial = css({
  color: 'text.body',
  fontSize: '[11px]',
  fontWeight: 'bold',
});

export const card_duration = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '1',
  whiteSpace: 'nowrap',
});

export const card_seats = css({
  display: 'inline-flex',
  alignItems: 'baseline',
  gap: '1.5',
  marginInlineStart: 'auto',
  whiteSpace: 'nowrap',
});

export const card_seatStatus = css({ color: 'text.title', fontWeight: 'bold' });
