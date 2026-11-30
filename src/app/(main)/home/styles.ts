import { css, cva } from '@/styled-system/css';

export const srOnly = css({ srOnly: true });

export const pageContainer = css({
  containerType: 'inline-size',
  containerName: 'home',
});

export const pageGrid = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: '5',
  '@container home (min-width: 1072px)': {
    gridTemplateColumns: 'token(sizes.sidePanelWidth) minmax(0, 1fr)',
    gridTemplateRows: 'minmax(0, 1fr)',
    h: 'desktopContentHeight',
  },
});

export const sidebarColumn = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '5',
});

export const mainContainer = css({
  containerType: 'inline-size',
  containerName: 'home-main',
});

export const mainGrid = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  alignItems: 'start',
  gap: '8',
  '@container home-main (min-width: 1080px)': {
    gridTemplateColumns: 'minmax(0, 1fr) token(sizes.asideColumnWidth)',
    gap: '7',
  },
});

export const mainColumn = css({
  containerType: 'inline-size',
  containerName: 'home-main-column',
  display: 'flex',
  flexDirection: 'column',
  minW: '0',
  gap: '8',
});

export const greeting = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1.5',
});

export const greetingDate = css({
  fontSize: 'sm',
  color: 'text.secondary',
});

export const greetingTitle = css({
  fontSize: 'md',
  fontWeight: 'semibold',
  color: 'text.title',
  overflowWrap: 'anywhere',
});

export const greetingSubtitle = css({
  fontSize: 'sm',
  color: 'text.body',
});

export const countdownCard = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
  p: '5',
  bg: 'primary.default',
  color: 'primary.textOnPrimary',
  borderRadius: '3xl',
  fontSize: 'sm',
});

export const countdownLabel = css({
  fontSize: 'sm',
  fontWeight: 'semibold',
});

export const countdownDays = css({
  display: 'flex',
  alignItems: 'baseline',
  gap: '1.5',
});

export const countdownNumber = css({
  fontSize: '4xl',
  fontWeight: 'semibold',
  lineHeight: 'tight',
  fontVariantNumeric: 'tabular-nums',
});

export const countdownLink = css({
  display: 'inline-flex',
  alignItems: 'center',
  alignSelf: 'flex-start',
  gap: '1.5',
  mt: '1',
  fontWeight: 'semibold',
  textDecoration: 'underline',
  textDecorationColor: 'transparent',
  textUnderlineOffset: '3px',
  overflowWrap: 'anywhere',
  transitionProperty: 'colors',
  transitionDuration: 'fast',
  _hover: { textDecorationColor: 'border.underlineOnDark' },
  _focusVisible: {
    outline: 'focusRing',
    outlineColor: 'primary.textOnPrimary',
    outlineOffset: '0.5',
  },
  '& svg': { flexShrink: '0' },
});

export const sidebarSection = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '3',
});

export const sidebarHeading = css({
  fontSize: 'md',
  fontWeight: 'semibold',
  color: 'text.title',
});

export const calendar_header = css({
  display: 'flex',
  alignItems: 'center',
  gap: '1',
  '& > h2': { flex: '1' },
});

export const calendar_table = css({
  width: 'full',
  tableLayout: 'fixed',
  textAlign: 'center',
});

export const calendar_weekday = css({
  pb: '1',
  fontSize: 'xs',
  fontWeight: 'medium',
  color: 'text.secondary',
});

export const calendar_day = cva({
  base: {
    position: 'relative',
    display: 'grid',
    placeItems: 'center',
    h: '9',
    fontSize: 'sm',
    lineHeight: 'none',
    fontVariantNumeric: 'tabular-nums',
    color: 'text.body',
  },
  variants: {
    isOutside: {
      true: { color: 'text.placeholder' },
    },
    hasSession: {
      true: { fontWeight: 'semibold' },
    },
    isToday: {
      true: {
        backgroundColor: 'primary.default',
        borderRadius: 'md',
        color: 'text.white',
        fontWeight: 'bold',
      },
    },
  },
});

export const calendar_sessionDot = css({
  position: 'absolute',
  bottom: '1',
  boxSize: '1',
  borderRadius: 'full',
  bg: 'primary.default',
  '[aria-current="date"] &': { bg: 'primary.textOnPrimary' },
});

export const notice_content = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1',
});

export const notice_title = css({
  fontSize: 'sm',
  fontWeight: 'semibold',
  color: 'text.title',
});

export const notice_description = css({
  fontSize: 'sm',
  lineHeight: 'relaxed',
  color: 'text.body',
});

export const statusContent = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: '4',
});

export const statusTitle = css({
  fontSize: 'md',
  fontWeight: 'semibold',
  color: 'text.title',
});

export const statusDescription = css({
  color: 'text.secondary',
  lineHeight: 'relaxed',
});

export const loadingSection = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '3',
});

export const mainSection = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '3.5',
});

export const sessions_actions = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '1.5',
});

export const sessions_grid = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: '3.5',
  '@container home-main-column (min-width: 560px)': {
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  },
});

export const sessions_card = css({
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr)',
  alignItems: 'center',
  rowGap: '1.5',
  columnGap: '3',
  p: '3',
  bg: 'card.bg',
  borderRadius: '3xl',
  '@container home-main-column (min-width: 960px)': {
    gridTemplateColumns: 'auto minmax(0, 1fr) auto',
    gap: '4',
  },
});

export const sessions_dateBox = cva({
  base: {
    gridRow: 'span 2',
    alignSelf: 'start',
    display: 'grid',
    placeItems: 'center',
    w: '16',
    minH: '16',
    borderRadius: '2xl',
    bg: 'bg.muted',
    color: 'text.body',
    fontSize: 'xs',
    lineHeight: 'tight',
    '@container home-main-column (min-width: 960px)': {
      gridRow: 'auto',
      alignSelf: 'center',
    },
  },
  variants: {
    highlighted: {
      true: {
        bg: 'primary.default',
        color: 'primary.textOnPrimary',
      },
    },
  },
});

export const sessions_date = css({
  display: 'grid',
  justifyItems: 'center',
});

export const sessions_day = css({
  fontSize: '2xl',
  fontWeight: 'semibold',
  fontVariantNumeric: 'tabular-nums',
});

export const sessions_details = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1.5',
  minW: '0',
});

export const sessions_systemLabel = css({
  fontSize: 'xs',
  color: 'text.secondary',
  overflowWrap: 'anywhere',
});

export const sessions_name = css({
  fontSize: 'sm',
  fontWeight: 'bold',
  color: 'text.title',
  lineHeight: 'tight',
  overflowWrap: 'anywhere',
});

export const sessions_link = css({
  textDecoration: 'underline',
  textDecorationColor: 'transparent',
  textUnderlineOffset: '2px',
  transitionProperty: 'colors',
  transitionDuration: 'fast',
  _hover: { textDecorationColor: 'border.underline' },
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
});

export const sessions_meta = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  rowGap: '1.5',
  columnGap: '2',
});

export const sessions_time = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '1',
  fontSize: 'xs',
  color: 'text.secondary',
  fontVariantNumeric: 'tabular-nums',
  '& svg': { flexShrink: '0' },
});

export const sessions_status = css({
  justifySelf: 'start',
  whiteSpace: 'nowrap',
});

export const activity_content = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '4',
});

export const activity_list = css({
  display: 'flex',
  flexDirection: 'column',
});

export const activity_item = css({
  display: 'flex',
  alignItems: 'flex-start',
  gap: '3',
  py: '3',
});

export const activity_details = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1',
  minW: '0',
});

const activityIconCircle = {
  display: 'grid',
  placeItems: 'center',
  boxSize: '8',
  borderRadius: 'full',
  flexShrink: '0',
} as const;

export const activity_iconCircleBlue = css({
  ...activityIconCircle,
  bg: 'info.subtle',
  color: 'info.text',
});

export const activity_iconCircleGreen = css({
  ...activityIconCircle,
  bg: 'badge.successBg',
  color: 'badge.successText',
});

export const activity_iconCirclePink = css({
  ...activityIconCircle,
  bg: 'pink.100',
  color: 'pink.700',
});

export const activity_iconCircleDefault = css({
  ...activityIconCircle,
  bg: 'bg.muted',
  color: 'text.secondary',
});

export const activity_label = css({
  fontSize: 'xs',
  fontWeight: 'semibold',
  color: 'text.secondary',
});

export const activity_text = css({
  fontSize: 'sm',
  color: 'text.title',
  lineHeight: 'relaxed',
  overflowWrap: 'anywhere',
});

export const activity_timestamp = css({
  fontSize: 'xs',
  color: 'text.secondary',
});

export const activity_empty = css({
  fontSize: 'sm',
  color: 'text.secondary',
  textAlign: 'center',
  py: '6',
});

// ========================================
// 空状態
// ========================================
export const emptyState = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  py: '12',
  gap: '4',
  color: 'text.secondary',
});

export const emptyStateIcon = css({
  fontSize: '3xl',
});

export const emptyStateText = css({
  fontSize: 'md',
  textAlign: 'center',
});

// ========================================
// シナリオグリッド
// ========================================
export const scenarioGrid = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: '3.5',
  '@container home-main-column (min-width: 480px)': {
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  },
  '@container home-main-column (min-width: 760px)': {
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  },
});
