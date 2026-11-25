import { css, cva, cx } from '@/styled-system/css';
import { sectionSurface } from '@/styles/sectionSurface';

export const calendarContainer = cx(
  sectionSurface,
  css({
    overflow: 'hidden',
  }),
);

export const calendarHeader = css({
  display: 'grid',
  gridTemplateColumns: '1fr auto 1fr',
  alignItems: 'center',
  py: '4',
  px: '6',
  borderBottomWidth: '1px',
  borderBottomStyle: 'solid',
  borderBottomColor: 'border.subtle',
});

export const calendarTitle = css({
  fontSize: '[18px]',
  fontWeight: 'semibold',
  color: 'text.title',
});

export const calendarNavButton = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  w: '[32px]',
  h: '8',
  borderRadius: 'md',
  border: 'none',
  bg: 'transparent',
  cursor: 'pointer',
  color: 'icon.default',
  transitionProperty: 'common',
  transitionDuration: 'normal',
  _hover: {
    bg: 'primary.subtleHover',
    color: 'primary.text',
  },
  _last: { justifySelf: 'end' },
});

export const calendarGrid = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5',
  p: '2',
});

export const calendarWeekHeader = css({
  display: 'grid',
  gridTemplateColumns: '[repeat(7, minmax(0, 1fr))]',
  gap: '0.5',
});

export const calendarWeek = css({
  display: 'grid',
  gridTemplateColumns: '[repeat(7, minmax(0, 1fr))]',
  gap: '0.5',
  borderTopWidth: '1px',
  borderTopStyle: 'solid',
  borderTopColor: 'primary.100',
  pt: '0.5',
});

export const calendarWeekDay = css({
  py: '3',
  textAlign: 'center',
  fontSize: '[13px]',
  fontWeight: 'medium',
  color: 'text.secondary',
});

export const calendarDay = cva({
  base: {
    position: 'relative',
    minH: { base: '[60px]', md: '[80px]' },
    p: '2',
    border: 'none',
    borderRadius: 'sm',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    cursor: 'pointer',
    '&[data-join-next=true]': {
      borderTopRightRadius: '0',
      borderBottomRightRadius: '0',
      _after: {
        content: '""',
        position: 'absolute',
        top: '0',
        bottom: '0',
        right: '[-2px]',
        w: '0.5',
        bg: 'bg.page',
      },
    },
    '&[data-join-prev=true]': {
      borderTopLeftRadius: '0',
      borderBottomLeftRadius: '0',
    },
  },
  variants: {
    isCurrentMonth: {
      true: {
        bg: 'card.bg',
      },
      false: {
        bg: 'bg.page',
      },
    },
    isToday: {
      true: {
        bg: 'primary.subtleHover',
      },
    },
    isSelected: {
      true: {
        outline: '[2px solid]',
        outlineColor: 'border.focus',
        outlineOffset: '[-2px]',
      },
    },
  },
});

export const calendarDayNumber = cva({
  base: {
    fontSize: '[13px]',
    fontWeight: 'medium',
    mb: '[4px]',
  },
  variants: {
    isCurrentMonth: {
      true: {
        color: 'text.body',
      },
      false: {
        color: 'gray.400',
      },
    },
    isToday: {
      true: {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        w: '[24px]',
        h: '6',
        borderRadius: 'full',
        bg: 'primary.default',
        color: 'primary.textOnPrimary',
      },
    },
  },
});

export const calendarSessionDot = css({
  display: 'flex',
  alignItems: 'center',
  gap: '[2px]',
  px: '[6px]',
  py: '[2px]',
  fontSize: '[11px]',
  bg: 'primary.subtle',
  color: 'primary.text',
  borderRadius: 'sm',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  mb: '[2px]',
  _hover: {
    bg: 'primary.subtleHover',
  },
});

export const calendarUnscheduledSection = css({
  px: '6',
  py: '4',
  borderTopWidth: '1px',
  borderTopStyle: 'solid',
  borderTopColor: 'border.subtle',
});

export const calendarUnscheduledTitle = css({
  fontSize: '[13px]',
  fontWeight: 'medium',
  color: 'gray.500',
  mb: '3',
});

export const calendarUnscheduledList = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '2',
});

export const calendarUnscheduledItem = css({
  px: '3',
  py: '1.5',
  fontSize: '[13px]',
  bg: 'orange.100',
  color: 'orange.600',
  borderRadius: 'md',
  cursor: 'pointer',
  transitionProperty: 'common',
  transitionDuration: '[0.2s]',
  _hover: {
    bg: 'orange.200',
  },
});

export const calendar_sessionDots = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '[2px]',
});
