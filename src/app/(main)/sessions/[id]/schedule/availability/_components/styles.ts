import { css, cva, cx } from '@/styled-system/css';
import { sectionSurface } from '@/styles/sectionSurface';

export const storyCanvas = css({
  minH: 'screen',
  p: { base: '4', md: '6' },
  bg: { base: 'card.bg', md: 'bg.page' },
});

export const storyCanvas_content = css({
  maxW: '[1240px]',
  mx: 'auto',
});

export const workspace = css({
  display: 'grid',
  gap: '4',
  md: {
    gridTemplateColumns: 'minmax(0, 1fr) 360px',
    gap: '6',
  },
});

export const workspaceMain = css({
  display: 'flex',
  flexDirection: 'column',
  minW: '0',
  containerType: 'inline-size',
  gap: '4',
});

export const workspacePanels = css({
  display: 'grid',
  alignItems: 'start',
  gap: '4',
  '@container (min-width: 640px)': {
    gridTemplateColumns: 'minmax(0, 3fr) minmax(0, 2fr)',
  },
});

export const workspacePanel = cx(sectionSurface, css({ minW: '0' }));

export const card = cx(
  sectionSurface,
  css({
    p: '0',
    pb: '0',
  }),
);

export const cardTitle = css({
  fontSize: 'sm',
  fontWeight: 'semibold',
  color: 'text.title',
});

export const cardBody = css({
  px: { base: '0', md: '4' },
  py: '4',
});

export const desktopSidebar = css({
  display: 'none',
  alignSelf: 'start',
  md: {
    display: 'block',
  },
});

export const mobileOnly = css({
  display: 'block',
  md: {
    display: 'none',
  },
});

export const mobileDrawerBackdrop = css({
  position: 'fixed',
  inset: '0',
  bg: 'overlay.dark',
  zIndex: 'overlay',
  md: {
    display: 'none',
  },
  _open: {
    animation: '[fadeIn var(--durations-normal) ease-out]',
  },
  _closed: {
    animation: '[fadeOut var(--durations-normal) ease-in]',
  },
});

export const mobileDrawerPositioner = css({
  position: 'fixed',
  inset: '0',
  display: 'flex',
  alignItems: 'flex-end',
  justifyContent: 'center',
  zIndex: 'modal',
  md: {
    display: 'none',
  },
});

export const mobileDrawerContent = css({
  outline: 'none',
  width: 'full',
  maxH: '[85dvh]',
  bg: 'white',
  borderTopLeftRadius: '3xl',
  borderTopRightRadius: '3xl',
  boxShadow: 'dialog.default',
  display: 'grid',
  gridTemplateRows: 'auto auto minmax(0,1fr)',
  _open: {
    animation: '[slideInUp var(--durations-normal) ease-out]',
  },
  _closed: {
    animation: '[slideOutDown var(--durations-normal) ease-in]',
  },
});

export const mobileDrawerHandle = css({
  display: 'flex',
  justifyContent: 'center',
  py: '2',
});

export const mobileDrawerHandleBar = css({
  width: '10',
  height: '1',
  rounded: 'full',
  bg: 'gray.300',
});

export const mobileDrawerHeader = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '3',
  px: '4',
  py: '3',
  borderBottomWidth: '1px',
  borderBottomStyle: 'solid',
  borderBottomColor: 'gray.100',
  '& > :last-child': { marginInlineStart: 'auto' },
});

export const mobileDrawerTitleHidden = css({ srOnly: true });

export const mobileDrawerTitle = css({
  fontSize: 'sm',
  fontWeight: 'semibold',
  color: 'gray.800',
});

export const mobileDrawerBody = css({
  minH: '0',
  overflowY: 'auto',
  p: '4',
});

export const calendarShell = css({
  display: 'grid',
  gap: '3',
});

export const calendarLegend = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '2',
});

export const legendItem = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '1.5',
  fontSize: 'xs',
  color: 'text.secondary',
});

export const legendSwatch = css({
  width: '3.5',
  height: '2.5',
  rounded: 'sm',
  flexShrink: '0',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.subtle',
});

export const emptyState = css({
  borderRadius: 'xl',
  borderWidth: '1px',
  borderStyle: 'dashed',
  borderColor: 'gray.100',
  bg: 'gray.50',
  p: '4',
  fontSize: 'sm',
  color: 'gray.600',
});

export const selectedTimeBlocksPanel = css({
  display: 'grid',
  gap: '3',
});

export const selectedTimeBlocksSummary = css({
  display: 'grid',
  gap: '1',
});

export const selectedTimeBlocksSummaryRow = css({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '3',
  fontSize: 'sm',
  color: 'gray.700',
});

export const summaryValueStrong = css({
  fontWeight: 'semibold',
  color: 'gray.900',
});

export const progressBadge = cva({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    px: '2',
    py: '1',
    borderRadius: 'full',
    fontSize: 'xs',
    fontWeight: 'semibold',
    borderWidth: '1px',
    borderStyle: 'solid',
  },
  variants: {
    status: {
      neutral: {
        bg: 'gray.50',
        color: 'gray.700',
        borderColor: 'gray.100',
      },
      success: {
        bg: 'green.50',
        color: 'green.700',
        borderColor: 'green.200',
      },
      warning: {
        bg: 'amber.50',
        color: 'amber.700',
        borderColor: 'amber.200',
      },
    },
  },
  defaultVariants: {
    status: 'neutral',
  },
});

export const timeBlockList = css({
  display: 'grid',
  gap: '2',
});

export const timeBlockListItem = cva({
  base: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0,1fr) auto',
    gap: '2',
    alignItems: 'center',
  },
  variants: {
    variant: {
      submit: {
        '&:not(:last-child)': {
          pb: '2',
          borderBottomWidth: '1px',
          borderBottomStyle: 'solid',
          borderBottomColor: 'border.subtle',
        },
      },
      confirm: {
        p: '3',
        borderRadius: 'lg',
        borderWidth: '1px',
        borderStyle: 'solid',
        borderColor: 'gray.100',
        bg: 'white',
      },
    },
  },
  defaultVariants: { variant: 'confirm' },
});

export const timeBlockListItemMain = css({
  minW: '0',
  display: 'grid',
  gap: '0.5',
});

export const timeBlockListItemLabel = css({
  display: 'grid',
  gridTemplateColumns: { base: 'minmax(0, 1fr)', md: 'auto minmax(0, 1fr)' },
  alignItems: 'baseline',
  columnGap: '3',
  rowGap: '1',
  fontSize: 'sm',
  fontWeight: 'semibold',
  color: 'gray.900',
  lineHeight: '[1.3]',
});

export const timeBlockListItemTimeGroup = css({
  display: 'flex',
  alignItems: 'baseline',
  flexWrap: 'wrap',
  columnGap: '2',
  rowGap: '0.5',
});

export const timeBlockListItemSub = css({
  fontSize: 'xs',
  color: 'text.secondary',
});

export const timeBlockListItemActions = css({
  display: 'flex',
  alignItems: 'center',
  gap: '1',
});

export const miniButton = css({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minW: '7',
  height: '7',
  px: '2',
  borderRadius: 'md',
  bg: 'transparent',
  color: 'gray.500',
  fontSize: 'xs',
  fontWeight: 'medium',
  cursor: 'pointer',
  _hover: {
    bg: 'gray.100',
    color: 'gray.700',
  },
  _disabled: {
    opacity: '[0.4]',
    cursor: 'not-allowed',
  },
  _focusVisible: {
    outline: 'focusRing',
  },
});

export const stickyBar = css({
  position: 'sticky',
  bottom: { base: '[var(--mobile-bottom-nav-offset, 0px)]', md: '0' },
  transitionProperty: '[bottom]',
  transitionDuration: 'normal',
  transitionTimingFunction: 'ease-out',
  zIndex: 'sticky',
  width: 'full',
  mt: 'auto',
  py: '2',
});

export const stickyBarInner = css({
  width: 'full',
  borderRadius: '2xl',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.paper',
  bg: 'bg.card',
  boxShadow: 'card.default',
  p: '3',
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '3',
});

export const stickySummary = css({
  minW: '0',
  flexGrow: '1',
  flexBasis: { base: 'full', md: '[auto]' },
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  columnGap: '3',
  rowGap: '1',
});

export const stickySummaryRow = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '3',
});

export const stickySummaryText = css({
  fontSize: 'xs',
  color: 'gray.600',
  display: 'grid',
  gap: '0.5',
});

export const stickySummaryStrong = css({
  fontSize: 'sm',
  fontWeight: 'semibold',
  color: 'gray.900',
});

export const stickyActions = css({
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'flex-end',
  alignItems: 'center',
  flexGrow: '1',
  gap: '2',
});

export const stickyStatus = css({
  fontSize: 'xs',
  fontWeight: 'semibold',
  color: 'text.body',
  overflowWrap: 'anywhere',
  '&:empty': { position: 'absolute' },
});

export const stickyError = css({
  display: 'flex',
  alignItems: 'flex-start',
  gap: '2',
  px: '2',
  py: '1',
  rounded: 'md',
  bg: 'bg.error',
  color: 'error.text',
  fontSize: 'xs',
  fontWeight: 'semibold',
  overflowWrap: 'anywhere',
  '& svg': { flexShrink: '0', fontSize: 'md' },
});

export const sectionDivider = css({ borderTopColor: 'border.subtle' });

export const sectionStack = css({
  display: 'grid',
  gap: '4',
});

export const pendingSection = cva({
  base: {
    transitionProperty: 'common',
    transitionDuration: 'fast',
  },
  variants: {
    pending: {
      true: {
        opacity: '[0.5]',
        pointerEvents: 'none',
      },
    },
  },
  defaultVariants: {
    pending: false,
  },
});

export const sectionHeader = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '3',
});

export const sectionTitle = css({
  fontSize: 'sm',
  fontWeight: 'semibold',
  color: 'gray.900',
});

export const helperText = css({
  fontSize: 'xs',
  color: 'gray.600',
});

export const fieldset = css({
  containerType: 'inline-size',
  display: 'grid',
  gap: '2',
});

export const fieldRow = css({
  display: 'grid',
  gridTemplateColumns: '1fr',
  gap: '2',
  '@container (min-width: 480px)': {
    gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr) auto',
    alignItems: 'end',
  },
});

export const fieldLabel = css({
  display: 'grid',
  minW: '0',
  gap: '1',
  fontSize: 'xs',
  color: 'gray.700',
  fontWeight: 'medium',
});

export const input = css({
  width: 'full',
  minW: '0',
  minH: '[40px]',
  px: '3',
  py: '2',
  borderRadius: 'md',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'gray.100',
  bg: 'white',
  color: 'gray.900',
  fontSize: 'sm',
  _focusVisible: {
    outline: 'focusRing',
  },
});

export const inlineError = css({
  fontSize: 'xs',
  color: 'error.text',
});

export const sidebarList = css({
  display: 'grid',
  gap: '2',
});

export const sidebarItemButton = cva({
  base: {
    width: 'full',
    textAlign: 'left',
    borderRadius: 'lg',
    borderWidth: '1px',
    borderStyle: 'solid',
    p: '3',
    display: 'grid',
    gap: '1',
    cursor: 'pointer',
    transitionProperty: 'common',
    transitionDuration: 'fast',
    _focusVisible: {
      outline: 'focusRing',
    },
  },
  variants: {
    state: {
      default: {
        bg: 'white',
        borderColor: 'gray.100',
        _hover: {
          bg: 'gray.50',
          borderColor: 'gray.200',
        },
      },
      selected: {
        bg: 'green.50',
        borderColor: 'green.300',
        _hover: {
          bg: 'green.100',
        },
      },
      partial: {
        bg: 'amber.50',
        borderColor: 'amber.300',
        _hover: {
          bg: 'amber.100',
        },
      },
    },
  },
  defaultVariants: {
    state: 'default',
  },
});

export const sidebarItemTitle = css({
  fontSize: 'sm',
  fontWeight: 'semibold',
  color: 'gray.900',
  lineHeight: '[1.3]',
});

export const sidebarItemMeta = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '1.5',
  alignItems: 'center',
  fontSize: 'xs',
  color: 'gray.600',
});

export const tagBadge = cva({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    px: '1.5',
    py: '0.5',
    rounded: 'full',
    fontSize: '[10px]',
    fontWeight: 'semibold',
    borderWidth: '1px',
    borderStyle: 'solid',
  },
  variants: {
    tone: {
      neutral: {
        bg: 'gray.50',
        color: 'gray.700',
        borderColor: 'gray.100',
      },
      accent: {
        bg: 'blue.50',
        color: 'blue.700',
        borderColor: 'blue.200',
      },
      caution: {
        bg: 'amber.50',
        color: 'amber.700',
        borderColor: 'amber.200',
      },
      success: {
        bg: 'green.50',
        color: 'green.700',
        borderColor: 'green.200',
      },
    },
  },
  defaultVariants: {
    tone: 'neutral',
  },
});

export const sourceBreakdown = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '3',
  px: '1',
});

export const sourceBreakdownItem = css({
  fontSize: 'xs',
  color: 'gray.600',
});

export const recommendationGroup = css({
  display: 'grid',
  gap: '2',
});

export const recommendationGroupNote = css({
  fontSize: 'xs',
  color: 'amber.700',
  bg: 'amber.50',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'amber.200',
  px: '2.5',
  py: '2',
  rounded: 'md',
});

export const recommendationError = css({
  rounded: 'lg',
  px: '3',
  py: '2.5',
  fontSize: 'sm',
  borderWidth: '1px',
  borderStyle: 'solid',
  bg: 'bg.error',
  color: 'error.text',
  borderColor: 'border.error',
});
