import { feedbackStatusTone } from '../../../_components/feedbackStatusStyles';

import { css, cva, cx } from '@/styled-system/css';

import type { FeedbackDetail } from '../../../interface';

export const progress_section = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '3',
});

export const progress_title = css({
  color: 'text.title',
  fontSize: 'md',
  fontWeight: 'semibold',
});

export const progress_steps = css({ listStyle: 'none' });

export const progress_step = css({
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr)',
  gap: '3',
});

export const progress_track = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  '&:is(li:not(:last-child) > *)::after': {
    content: '""',
    flexGrow: 1,
    w: '0.5',
    bg: 'border.subtle',
  },
});

const progress_marker = css({
  display: 'grid',
  placeItems: 'center',
  boxSize: '5',
  flexShrink: 0,
  borderRadius: 'full',
  fontSize: 'xs',
});

export const progress_upcomingMarker = cx(
  progress_marker,
  css({
    borderWidth: 'hairline',
    borderStyle: 'solid',
    borderColor: 'border.default',
  }),
);

export const progress_statusMarker = (status: FeedbackDetail['status']) =>
  cx(progress_marker, feedbackStatusTone({ status }));

export const progress_stepContent = css({
  display: 'flex',
  flexDirection: 'column',
  '&:is(li:not(:last-child) > *)': { pb: '3' },
});

export const progress_stepLabel = cva({
  base: { fontSize: 'sm', color: 'text.body' },
  variants: {
    state: {
      reached: { fontWeight: 'medium' },
      current: { color: 'text.title', fontWeight: 'bold' },
      upcoming: { color: 'text.secondary' },
    },
  },
});

export const progress_note = css({
  display: 'flex',
  flexWrap: 'wrap',
  columnGap: '2',
  fontSize: 'xs',
  color: 'text.secondary',
});

export const progress_closedContent = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: '1',
});

export const progress_mergeLink = css({
  fontSize: 'sm',
  color: 'text.body',
  textDecoration: 'underline',
  textUnderlineOffset: '0.5',
  _hover: { color: 'primary.hover' },
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
});
