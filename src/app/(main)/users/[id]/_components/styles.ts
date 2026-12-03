import { css } from '@/styled-system/css';

export const profile_body = css({
  display: 'grid',
  gap: '4',
  overflowWrap: 'anywhere',
  '@container two-pane-shell (min-width: 1072px)': {
    px: '3',
    py: '2',
  },
});

export const profile_identity = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '1',
  textAlign: 'center',
});

export const profile_name = css({
  mt: '1.5',
  fontSize: '2xl',
  fontWeight: 'bold',
  color: 'text.title',
  lineHeight: 'tight',
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
});

export const profile_handle = css({
  color: 'text.secondary',
  fontSize: 'sm',
});

export const profile_bio = css({
  color: 'text.body',
  fontSize: 'sm',
  lineHeight: 'relaxed',
  whiteSpace: 'pre-wrap',
});

export const profile_stats = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: '2',
});

export const profile_stat = css({
  display: 'flex',
  flexDirection: 'column-reverse',
  alignItems: 'center',
  gap: '0.5',
  bg: 'bg.card',
  borderRadius: '2xl',
  px: '1',
  py: '3',
  textAlign: 'center',
});

export const profile_statLabel = css({
  fontSize: 'xs',
  color: 'text.secondary',
});

export const profile_statValue = css({
  fontSize: 'xl',
  fontWeight: 'semibold',
  color: 'text.title',
  fontVariantNumeric: 'tabular-nums',
});

export const profile_systems = css({
  display: 'grid',
  gap: '1.5',
  px: '1',
  color: 'text.body',
  fontSize: 'sm',
});

export const profile_systemList = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '1.5',
});

export const profile_membership = css({
  px: '1',
  color: 'text.secondary',
  fontSize: 'xs',
});

export const detail_article = css({
  containerType: 'inline-size',
  containerName: 'user-detail-content',
  display: 'flex',
  flexDirection: 'column',
  gap: '8',
  minWidth: '0',
  '& > section': { scrollMarginTop: '20' },
});

export const detail_aside = css({
  position: 'sticky',
  top: '8',
  alignSelf: 'start',
  minWidth: '0',
  flexDirection: 'column',
});

export const loading_toc = css({
  alignSelf: 'flex-end',
});

export const section = css({
  display: 'grid',
  gap: '3',
  minWidth: '0',
});

export const section_heading = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '2.5',
});

export const section_empty = css({
  color: 'text.secondary',
  fontSize: 'sm',
});

export const recruitments_grid = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: '4',
  '@container user-detail-content (min-width: 512px)': {
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  },
});

export const reviews_list = css({
  display: 'grid',
  gap: '3',
});

export const history_section = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) auto',
  alignItems: 'center',
  gap: '3',
  minWidth: '0',
});

export const history_body = css({
  gridColumn: '1 / -1',
});

export const history_groups = css({
  display: 'grid',
  gap: '3',
});

export const history_month = css({
  display: 'grid',
  gap: '2.5',
});

export const history_monthHeading = css({
  px: '1',
  color: 'text.body',
  fontSize: 'sm',
  fontWeight: 'semibold',
});

export const history_list = css({
  display: 'grid',
  gap: '0.5',
  p: '1.5',
  borderRadius: '3xl',
  bg: 'bg.card',
});

export const historyRow_link = css({
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr)',
  gridTemplateAreas: '"date title" "date metadata"',
  alignItems: 'center',
  columnGap: '3',
  rowGap: '2',
  px: '3',
  py: '2.5',
  borderRadius: '2xl',
  color: 'text.title',
  transitionProperty: 'background',
  transitionDuration: 'fast',
  _hover: { bg: 'bg.hover' },
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
  '@container user-detail-content (min-width: 640px)': {
    gridTemplateColumns: 'auto minmax(0, 1fr) auto',
    gridTemplateAreas: '"date title metadata"',
    columnGap: '4',
    px: '4',
    py: '3',
  },
});

export const historyRow_date = css({ gridArea: 'date' });

export const historyRow_title = css({
  gridArea: 'title',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5',
  minWidth: '0',
  overflowWrap: 'anywhere',
  '& strong': { fontWeight: 'semibold' },
  '&:is(a:hover *, a:focus-visible *) strong': {
    textDecoration: 'underline',
    textUnderlineOffset: '0.5',
  },
});

export const historyRow_system = css({
  color: 'text.secondary',
  fontSize: 'xs',
});

export const historyRow_metadata = css({
  gridArea: 'metadata',
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  columnGap: '2.5',
  rowGap: '1.5',
  color: 'text.body',
  fontSize: 'xs',
  '@container user-detail-content (min-width: 640px)': {
    gap: '4',
    fontSize: 'sm',
  },
});

export const historyRow_participants = css({
  '--avatar-overlap': 'calc(token(spacing.1.5) * -1)',
  display: 'flex',
  flexWrap: 'wrap',
  maxWidth: '32',
  rowGap: '1',
  '& > * + *': { marginInlineStart: 'var(--avatar-overlap)' },
});

export const historyRow_avatar = css({
  borderStyle: 'solid',
  borderWidth: 'thin',
  borderColor: 'bg.card',
});

export const historyRow_duration = css({
  textAlign: 'end',
  fontVariantNumeric: 'tabular-nums',
  '@container user-detail-content (min-width: 640px)': {
    minWidth: '16',
  },
});
