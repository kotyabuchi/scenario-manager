import { css, cva } from '@/styled-system/css';

export const dayTimeline_scroll = css({
  mt: '3',
  minW: '0',
  overflowX: 'auto',
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
});

export const dayTimeline_chart = css({
  display: 'grid',
  gap: '1',
  minW: '[calc(7rem + 2.75rem * var(--day-timeline-tick-count))]',
});

export const dayTimeline_lanes = css({
  display: 'grid',
  gap: '1',
});

export const dayTimeline_row = css({
  display: 'grid',
  gridTemplateColumns: '[7rem minmax(0, 1fr)]',
  alignItems: 'center',
});

export const dayTimeline_rowLabel = css({
  position: 'sticky',
  left: '0',
  zIndex: 'raised',
  alignSelf: 'stretch',
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  columnGap: '1.5',
  pr: '2',
  py: '1',
  bg: 'bg.card',
  color: 'text.body',
  fontSize: 'sm',
  fontWeight: 'semibold',
  overflowWrap: 'anywhere',
});

export const dayTimeline_role = css({
  color: 'text.secondary',
  fontSize: 'xs',
  fontWeight: 'medium',
  whiteSpace: 'nowrap',
});

export const dayTimeline_ticks = css({
  display: 'flex',
  alignItems: 'baseline',
  color: 'text.secondary',
  fontSize: 'xs',
  fontVariantNumeric: 'tabular-nums',
});

export const dayTimeline_tick = css({
  flex: '1',
  whiteSpace: 'nowrap',
});

export const dayTimeline_track = css({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  minH: '6',
  borderRadius: 'md',
  bg: 'bg.sunken',
});

export const dayTimeline_empty = css({
  px: '2',
  py: '0.5',
  color: 'text.secondary',
  fontSize: 'xs',
});

export const dayTimeline_bar = cva({
  base: {
    position: 'absolute',
    insetY: '0',
    left: '[var(--day-timeline-bar-left)]',
    width: '[var(--day-timeline-bar-width)]',
    borderRadius: 'md',
  },
  variants: {
    tone: {
      common: { bg: 'primary.default' },
      required: { bg: 'primary.300' },
      spectator: { bg: 'neutral.tint' },
    },
  },
});
