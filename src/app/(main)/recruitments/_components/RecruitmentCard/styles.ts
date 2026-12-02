import { css, cx } from '@/styled-system/css';
import { underlineLabel } from '@/styles/interaction';

const cardContainer = css({
  position: 'relative',
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr)',
  alignItems: 'start',
  gap: { base: '3', sm: '4' },
  p: {
    base: '3',
    sm: '3.5',
  },
  pr: { sm: '5' },
  color: 'text.body',
  _focusVisibleWithin: { outline: 'focusRing', outlineOffset: '0.5' },
});

export const card_container = cx('group', cardContainer);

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
  fontSize: 'xs',
});

export const card_system = css({
  px: '2',
  py: '0.5',
  borderRadius: 'lg',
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
  fontSize: 'lg',
  fontWeight: 'bold',
  lineHeight: 'snug',
  overflowWrap: 'anywhere',
});

const cardLink = css({
  _after: {
    content: '""',
    position: 'absolute',
    inset: '0',
    borderRadius: '3xl',
  },
  _focusVisible: { outline: 'none' },
});

export const card_link = cx(cardLink, underlineLabel);

export const card_description = css({
  lineClamp: 2,
  fontSize: 'sm',
  lineHeight: 'relaxed',
  overflowWrap: 'anywhere',
});

export const card_metadata = css({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  columnGap: '3.5',
  rowGap: '1.5',
  color: 'text.secondary',
  fontSize: 'sm',
});

export const card_keeper = css({
  display: 'flex',
  alignItems: 'center',
  gap: '1.5',
  overflowWrap: 'anywhere',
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
