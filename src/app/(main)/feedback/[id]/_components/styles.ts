import { feedbackStatusTone } from '../../_components/feedbackStatusStyles';

import { css, cva, cx } from '@/styled-system/css';

import type { FeedbackDetail } from '../../interface';

export const detail_intro = css({ display: 'grid', gap: '4', minW: '0' });

export const detail_back = css({
  '@container two-pane-shell (min-width: 1072px)': { display: 'none' },
});

export const detail_body = css({
  display: 'grid',
  gap: '6',
  minW: '0',
  color: 'text.body',
});

export const detail_description = css({
  display: 'grid',
  gap: '2.5',
  lineHeight: 'relaxed',
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
});

export const detail_aside = css({
  display: 'grid',
  gap: '4',
  minW: '0',
});

export const detailHeader = css({
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr)',
  alignItems: 'start',
  gap: { base: '3', sm: '5' },
});

export const detailHeader_copy = css({ display: 'grid', gap: '2.5' });

export const detailHeader_badges = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '2',
});

const detailHeader_badge = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '1.5',
  px: '2.5',
  py: '1',
  borderRadius: 'lg-plus',
  fontSize: 'xs',
  fontWeight: 'semibold',
});

export const detailHeader_status = (status: FeedbackDetail['status']) =>
  cx(detailHeader_badge, feedbackStatusTone({ status }));

export const detailHeader_category = cx(
  detailHeader_badge,
  css({ bg: 'bg.muted', color: 'text.body' }),
);

export const detailHeader_priority = cx(
  detailHeader_badge,
  css({ bg: 'badge.errorBg', color: 'badge.errorText' }),
);

export const detailHeader_title = css({
  color: 'text.title',
  fontSize: { base: '2xl', md: '3xl' },
  fontWeight: 'bold',
  lineHeight: 'snug',
  overflowWrap: 'anywhere',
});

export const detailHeader_metadata = css({
  display: 'flex',
  alignItems: 'baseline',
  flexWrap: 'wrap',
  columnGap: '2.5',
  rowGap: '1',
  color: 'text.secondary',
  fontSize: 'sm',
  overflowWrap: 'anywhere',
  '& > span + span::before': { content: '"・"', mr: '1.5' },
});

export const mergedFeedbacks = css({
  borderBlockWidth: 'hairline',
  borderBlockStyle: 'solid',
  borderBlockColor: 'border.paper',
  py: '3',
  fontSize: 'sm',
  overflowWrap: 'anywhere',
});

export const mergedFeedbacks_heading = css({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '2',
  fontWeight: 'semibold',
  color: 'text.title',
});

export const mergedFeedbacks_list = css({
  display: 'grid',
  gap: '1',
  mt: '2',
  ps: '6',
  listStyle: 'disc',
});

export const mergedFeedbacks_link = css({
  textDecoration: 'underline',
  textUnderlineOffset: '0.5',
  _hover: { color: 'primary.hover' },
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
});

// === AdminSection ===

export const adminSection_header = css({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '2',
  color: 'text.body',
});

export const adminSection_title = css({
  fontSize: 'md',
  fontWeight: 'semibold',
  color: 'text.title',
});

export const adminSection_visibility = css({
  ms: 'auto',
  fontSize: 'xs',
  color: 'text.secondary',
});

export const adminSection_form = css({
  display: 'grid',
  gap: '4',
  mt: '4',
});

export const adminSection_actions = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '2',
});

export const adminSection_result = cva({
  base: { fontSize: 'sm', fontWeight: 'semibold', color: 'primary.default' },
  variants: { isError: { true: { color: 'error.default' } } },
});

// === ActionSection ===

export const actionSection = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '2',
});

export const deleteConfirm_message = css({
  fontSize: 'sm',
  color: 'text.body',
  lineHeight: 'relaxed',
});
