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
  borderRadius: '6',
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

export const sidebarStory = css({
  maxW: 'sidePanelWidth',
  mx: 'auto',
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

export const sectionHeader = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  gap: '2',
  mb: '4',
});

export const sectionTitle = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
  fontSize: 'lg',
  fontWeight: 'bold',
  color: 'text.title',
});

export const sectionAccentBar = css({
  w: '1',
  h: '5',
  bg: 'primary.default',
  borderRadius: 'full',
  flexShrink: '0',
});

export const sectionLink = css({
  fontSize: 'sm',
  color: 'primary.default',
  textDecoration: 'none',
  display: 'flex',
  alignItems: 'center',
  gap: 'xs',
  _hover: {
    color: 'primary.hover',
    textDecoration: 'underline',
  },
});

// ========================================
// セッション一覧
// ========================================
export const sessions_list = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '4',
});

export const sessions_card = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '3',
  bg: 'bg.card',
  borderRadius: 'xl',
  p: '5',
  shadow: 'card.default',
  transitionProperty: 'common',
  transitionDuration: 'slow',
  _hover: {
    shadow: 'card.hover',
  },
  _focusVisible: {
    outline: 'focusRing',
    outlineOffset: '0.5',
  },
  sm: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '4',
  },
});

export const sessions_cardCompleted = css({
  '&:not(:hover)': {
    opacity: 'hover',
  },
});

export const sessions_leftBlock = css({
  display: 'flex',
  alignItems: 'center',
  gap: '4',
});

export const sessions_thumbnail = css({
  w: '14',
  h: '14',
  borderRadius: 'lg',
  objectFit: 'cover',
  flexShrink: '0',
  bg: 'bg.input',
  overflow: 'hidden',
});

export const sessions_thumbnailCompleted = css({
  filter: 'auto',
  grayscale: '100%',
});

export const sessions_topRow = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
  mb: '1',
});

const sessions_badgeBase = {
  px: '2',
  py: '0.5',
  fontSize: 'labelSmall',
  fontWeight: 'bold',
  borderRadius: 'sm',
  lineHeight: 'snug',
  textTransform: 'uppercase',
  letterSpacing: 'wide',
} as const;

export const sessions_badgeRecruiting = css({
  ...sessions_badgeBase,
  bg: 'badge.successBg',
  color: 'badge.successText',
});

export const sessions_badgePreparation = css({
  ...sessions_badgeBase,
  bg: 'badge.warningBg',
  color: 'badge.warningText',
});

export const sessions_badgeInProgress = css({
  ...sessions_badgeBase,
  bg: 'badge.successBg',
  color: 'badge.successText',
});

export const sessions_badgeCompleted = css({
  ...sessions_badgeBase,
  bg: 'badge.neutralBg',
  color: 'badge.neutralText',
});

export const sessions_systemLabel = css({
  fontSize: 'xs',
  color: 'text.secondary',
});

export const sessions_name = css({
  fontSize: 'sm',
  fontWeight: 'bold',
  color: 'text.title',
  lineClamp: '1',
});

export const sessions_nameCompleted = css({
  textDecoration: 'line-through',
  color: 'text.secondary',
});

export const sessions_rightBlock = css({
  display: 'flex',
  alignItems: 'center',
  gap: '6',
  justifyContent: 'flex-end',
  borderTopWidth: '1px',
  borderTopStyle: 'solid',
  borderTopColor: 'border.subtle',
  pt: '3',
  sm: {
    borderTop: 'none',
    pt: '0',
  },
});

export const sessions_avatarGroup = css({
  display: 'flex',
  alignItems: 'center',
});

export const sessions_avatar = css({
  w: '8',
  h: '8',
  borderRadius: 'full',
  borderWidth: '2px',
  borderStyle: 'solid',
  borderColor: 'text.white',
  objectFit: 'cover',
  bg: 'avatar.bg',
  ml: '-2',
  _first: { ml: '0' },
});

export const sessions_avatarOverflow = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  w: '8',
  h: '8',
  borderRadius: 'full',
  borderWidth: '2px',
  borderStyle: 'solid',
  borderColor: 'text.white',
  bg: 'bg.input',
  ml: '-2',
  fontSize: 'xs',
  fontWeight: 'medium',
  color: 'text.secondary',
});

export const sessions_dateBlock = css({
  textAlign: 'right',
  minW: '20',
});

export const sessions_dateText = css({
  display: 'block',
  fontSize: 'sm',
  fontWeight: 'bold',
  color: 'text.title',
});

export const sessions_timeText = css({
  display: 'block',
  fontSize: 'xs',
  color: 'text.secondary',
});

// ========================================
// アクティビティタイムライン
// ========================================
export const activity_container = css({
  bg: 'bg.card',
  borderRadius: 'xl',
  px: '6',
  py: '3',
  shadow: 'card.default',
});

export const activity_list = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '4',
});

export const activity_item = css({
  display: 'flex',
  alignItems: 'center',
  gap: '3',
  position: 'relative',
  '--home-activity-line-edge': 'calc(50% + token(spacing.4))',
  _before: {
    content: '""',
    position: 'absolute',
    left: '4',
    top: '-2',
    bottom: 'var(--home-activity-line-edge)',
    w: '0.5',
    bg: 'border.subtle',
  },
  _after: {
    content: '""',
    position: 'absolute',
    left: '4',
    top: 'var(--home-activity-line-edge)',
    bottom: '-2',
    w: '0.5',
    bg: 'border.subtle',
  },
  _first: {
    _before: { display: 'none' },
  },
  _last: {
    _after: { display: 'none' },
  },
});

const activity_iconCircleBase = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  w: '8',
  h: '8',
  borderRadius: 'full',
  flexShrink: '0',
  position: 'relative',
} as const;

export const activity_iconCircleBlue = css({
  ...activity_iconCircleBase,
  bg: 'blue.100',
  color: 'blue.600',
});

export const activity_iconCircleGreen = css({
  ...activity_iconCircleBase,
  bg: 'primary.100',
  color: 'primary.600',
});

export const activity_iconCircleAmber = css({
  ...activity_iconCircleBase,
  bg: 'orange.100',
  color: 'orange.600',
});

export const activity_iconCircleDefault = css({
  ...activity_iconCircleBase,
  bg: 'gray.100',
  color: 'text.secondary',
});

export const activity_text = css({
  flex: '1',
  fontSize: 'sm',
  color: 'text.body',
  fontWeight: 'medium',
  lineHeight: 'normal',
});

export const activity_timestamp = css({
  fontSize: 'xs',
  color: 'text.secondary',
  whiteSpace: 'nowrap',
  flexShrink: '0',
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
  py: '2xl',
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
  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 17.5rem), 1fr))',
  gap: '6',
});
