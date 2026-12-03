import { css } from '@/styled-system/css';

export const section = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '4',
  minW: '0',
  scrollMarginTop: '8',
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
  borderBottomWidth: 'hairline',
  borderBottomStyle: 'solid',
  borderBottomColor: 'border.paper',
  pb: '5',
  md: {
    bg: 'bg.card',
    borderWidth: 'hairline',
    borderStyle: 'solid',
    borderColor: 'border.paper',
    borderRadius: '3xl-plus',
    px: '6',
    pt: '7',
    pb: '6',
  },
});

export const sectionHeading = css({
  fontSize: 'md',
  fontWeight: 'semibold',
  color: 'text.title',
});

export const descriptionCount = css({
  mt: '1',
  textAlign: 'right',
  fontSize: 'xs',
  color: 'text.secondary',
});

export const settingSurface = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '3',
  p: '3',
  borderRadius: '2xl',
  transitionProperty: 'background',
  transitionDuration: 'fast',
  _hover: { bg: 'bg.frame' },
});

export const settingRow = css({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '4',
});

export const settingText = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1',
});

export const settingTitle = css({
  fontSize: 'bodyCompact',
  fontWeight: 'medium',
  color: 'text.title',
});

export const settingDescription = css({
  fontSize: 'supporting',
  color: 'text.secondary',
  lineHeight: 'supporting',
});

export const scheduleList = css({
  containerType: 'inline-size',
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
});

export const scheduleRow = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
});

export const scheduleRange = css({
  flex: '1',
  minW: '0',
  display: 'grid',
  alignItems: 'center',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: '1',
  '@/sm': {
    gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)',
    gap: '2',
  },
});

export const scheduleSeparator = css({
  fontSize: 'sm',
  color: 'text.secondary',
});

export const scheduleRemove = css({
  display: 'inline-flex',
  maxW: '0',
  overflow: 'hidden',
  pointerEvents: 'none',
  mr: '-2',
  transform: 'translateX(var(--spacing-2))',
  transition: 'all',
  transitionDuration: 'fast',
  transitionTimingFunction: 'ease-out',
  '[data-can-remove=true] &': {
    maxW: '9',
    pointerEvents: 'auto',
    mr: '0',
    transform: 'translateX(0)',
  },
});

export const scheduleAdd = css({ alignSelf: 'flex-start' });

export const recruitmentFields = css({
  display: 'grid',
  gridTemplateColumns: {
    base: 'minmax(0, 1fr)',
    sm: 'repeat(2, minmax(0, 1fr))',
  },
  gap: '4',
  px: '3',
  pt: '1',
  pb: '2',
});

export const recruitmentCount = css({
  display: 'grid',
  alignItems: 'center',
  gridTemplateColumns: 'minmax(0, 1fr) auto',
  gap: '2',
  fontSize: 'sm',
  color: 'text.secondary',
});

export const beginnerTitle = css({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '2',
});
