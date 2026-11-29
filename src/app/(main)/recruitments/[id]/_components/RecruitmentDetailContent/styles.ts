import { css, cva, cx } from '@/styled-system/css';

export const container = css({
  containerType: 'inline-size',
  containerName: 'recruitment-detail',
  minW: '0',
});

export const panel = css({
  display: 'grid',
  gap: '6',
  p: { base: '4', sm: '6' },
  bg: 'bg.panel',
  borderRadius: '7',
  boxShadow: '[inset 0 0 0 1px token(colors.whiteA.50)]',
  color: 'text.body',
  '@container recruitment-detail (min-width: 960px)': {
    gridTemplateColumns: '[minmax(0, 1fr) 380px]',
    gridTemplateRows: 'auto 1fr',
    alignItems: 'start',
    gap: '7',
    p: '8',
  },
});

export const intro = css({
  containerType: 'inline-size',
  containerName: 'recruitment-intro',
  display: 'grid',
  gap: '6',
  minW: '0',
});

export const intro_back = css({
  mx: { base: '-4', sm: '-6' },
  mt: { base: '-4', sm: '-6' },
  '@container two-pane-shell (min-width: 1072px)': { display: 'none' },
});

export const intro_header = css({ display: 'grid', gap: '3' });

export const intro_badges = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '2',
});

export const intro_system = css({
  px: '2.5',
  py: '1',
  borderRadius: '2.5',
  bg: 'info.subtle',
  color: 'info.text',
  fontSize: 'xs',
  fontWeight: 'semibold',
  overflowWrap: 'anywhere',
});

export const intro_beginner = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '1',
  px: '2.5',
  py: '1',
  borderRadius: '2.5',
  bg: 'bg.success',
  color: 'text.success',
  fontSize: 'xs',
  fontWeight: 'semibold',
});

export const intro_title = css({
  color: 'text.title',
  fontSize: { base: '2xl', md: '3xl' },
  fontWeight: 'bold',
  lineHeight: 'snug',
  overflowWrap: 'anywhere',
});

export const intro_metadata = css({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  rowGap: '2',
  columnGap: '4',
  color: 'text.secondary',
  fontSize: 'sm',
  overflowWrap: 'anywhere',
});

export const intro_link = css({
  display: 'inline-flex',
  alignItems: 'center',
  minH: '8',
  gap: '1.5',
  '& > svg': { flexShrink: '0' },
  '& strong': { color: 'text.title', fontWeight: 'semibold' },
  _hover: { textDecoration: 'underline' },
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
});

export const summary = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: '3',
  '@container recruitment-intro (min-width: 540px)': {
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  },
});

const surface = css({
  bg: 'card.bg',
  borderRadius: '5',
  shadow: 'card.default',
});

export const summary_card = css({
  display: 'grid',
  alignContent: 'start',
  gap: '1.5',
  p: '4',
  bg: 'card.bg',
  borderRadius: '5',
  shadow: 'card.default',
  overflowWrap: 'anywhere',
});

export const summary_item = css({ display: 'grid', gap: '1' });
export const summary_label = css({ color: 'text.secondary', fontSize: 'xs' });
export const summary_value = css({
  color: 'text.title',
  fontSize: 'md',
  fontWeight: 'semibold',
});
export const summary_hint = css({
  color: 'text.secondary',
  fontSize: 'sm',
  _empty: { display: 'none' },
});

export const aside = css({
  display: 'grid',
  gap: '4',
  minW: '0',
  '@container recruitment-detail (min-width: 960px)': {
    gridColumn: '2',
    gridRow: '1 / span 2',
    position: 'sticky',
    top: '4',
  },
});

export const body = css({
  display: 'grid',
  gap: '7',
  minW: '0',
  '@container recruitment-detail (min-width: 960px)': {
    gridColumn: '1',
    gridRow: '2',
  },
});

export const section = css({
  display: 'grid',
  gap: '3',
  scrollMarginTop: '4',
});

export const section_title = css({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '2.5',
  color: 'text.title',
  fontSize: 'lg',
  fontWeight: 'semibold',
});

export const description = cx(
  surface,
  css({
    p: { base: '4', sm: '5' },
    lineHeight: 'relaxed',
    overflowWrap: 'anywhere',
    whiteSpace: 'pre-wrap',
  }),
);

export const members_count = css({
  px: '2',
  py: '0.5',
  borderRadius: '2',
  bg: 'bg.subtle',
  color: 'text.secondary',
  fontSize: 'sm',
});

export const members_list = css({
  display: 'grid',
  gridTemplateColumns: '[repeat(auto-fit, minmax(min(100%, 12rem), 1fr))]',
  gap: '3',
  listStyleType: 'disc',
});

const dashedBorder = {
  borderWidth: '1px',
  borderStyle: 'dashed',
  borderColor: 'border.subtle',
} as const;

export const members_card = cva({
  base: {
    display: 'flex',
    alignItems: 'center',
    gap: '3',
    p: '4',
    minW: '0',
    borderRadius: '5',
  },
  variants: {
    empty: {
      true: { ...dashedBorder, color: 'text.secondary', fontSize: 'sm' },
      false: { bg: 'card.bg', shadow: 'card.default' },
    },
  },
  defaultVariants: { empty: false },
});

export const members_name = css({
  flex: '1',
  minW: '0',
  fontWeight: 'semibold',
  overflowWrap: 'anywhere',
});

export const members_role = css({
  px: '2',
  py: '0.5',
  bg: 'bg.subtle',
  borderRadius: '2',
  fontSize: 'xs',
  fontWeight: 'semibold',
  whiteSpace: 'nowrap',
});

export const members_emptyAvatar = css({
  ...dashedBorder,
  flexShrink: '0',
  boxSize: '10',
  borderRadius: 'full',
});

export const steps_list = css({
  display: 'grid',
  gridTemplateColumns: '[repeat(auto-fit, minmax(min(100%, 10rem), 1fr))]',
  gap: '3',
  listStyleType: 'decimal',
});

export const steps_card = cx(
  surface,
  css({ display: 'flex', gap: '2.5', p: '4' }),
);

export const steps_number = cva({
  base: {
    display: 'grid',
    placeItems: 'center',
    flexShrink: '0',
    boxSize: '7',
    borderRadius: 'full',
    bg: 'bg.subtle',
    color: 'text.body',
    fontSize: 'xs',
    fontWeight: 'bold',
  },
  variants: {
    reached: {
      true: { bg: 'primary.default', color: 'primary.textOnPrimary' },
    },
  },
});

export const steps_copy = css({
  display: 'grid',
  alignContent: 'start',
  gap: '1',
  color: 'text.secondary',
  fontSize: 'sm',
  lineHeight: 'relaxed',
  '& > strong': { color: 'text.title', fontWeight: 'semibold' },
});
