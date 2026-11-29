import { css, cva } from '@/styled-system/css';

export const contentArea_upcoming = css({
  w: 'full',
  minW: '0',
  display: 'flex',
  flexDirection: 'column',
  gap: '5',
});

export const resultHeader = css({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '2',
});

export const resultHeader_sortArea = css({
  display: 'flex',
  gap: '2',
  alignItems: 'center',
  ml: 'auto',
});

export const resultHeader_sortLabel = css({
  fontSize: '[13px]',
  color: 'text.secondary',
  whiteSpace: 'nowrap',
  flexShrink: 0,
});

export const moreButtonArea = css({
  display: 'flex',
  justifyContent: 'center',
  pt: '4',
});

export const viewContainer = css({
  display: 'flex',
  gap: '0',
  overflow: 'hidden',
  position: 'relative',
});

export const viewContainer_pending = css({
  opacity: 'disabled',
  transitionProperty: '[opacity]',
  transitionDuration: 'normal',
});

export const listPanel = cva({
  base: {
    transitionProperty: 'common',
    transitionDuration: 'slower',
    transitionTimingFunction: 'ease-in-out',
    flexShrink: '0',
    overflow: 'hidden',
  },
  variants: {
    calendarView: {
      true: {
        width: '80',
        minWidth: '80',
      },
      false: {
        width: 'full',
        minWidth: '0',
      },
    },
  },
});

export const calendarPanel = cva({
  base: {
    transitionProperty: 'common',
    transitionDuration: 'slower',
    transitionTimingFunction: 'ease-in-out',
    overflow: 'hidden',
    flexShrink: '0',
  },
  variants: {
    calendarView: {
      true: {
        width: '[calc(100% - 320px)]',
        // biome-ignore lint/plugin: カレンダーを展開した状態では日付と予定を本来の濃さで表示する。
        opacity: '[1]',
      },
      false: {
        width: '0',
        // biome-ignore lint/plugin: リスト表示へ戻すときはカレンダーを幅ゼロまで縮めながら完全に消す。
        opacity: '[0]',
      },
    },
  },
});

export const sessionSection = css({
  minW: '0',
  bg: 'bg.card',
  borderWidth: 'hairline',
  borderStyle: 'solid',
  borderColor: 'lightGreen.border',
  borderRadius: '2xl',
  shadow: 'card.default',
  p: { base: '3', md: '3.5' },
  containerType: 'inline-size',
});
export const sectionHeader = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '2',
  px: '3',
  py: '2.5',
  mb: '3.5',
  bg: 'bg.page',
  borderRadius: 'lg',
});
export const sectionTitle = css({
  fontSize: { base: 'md', md: 'lg' },
  fontWeight: 'semibold',
  color: 'text.title',
  minW: '0',
});
export const sectionNote = css({
  fontSize: 'xs',
  color: 'text.secondary',
  textAlign: 'right',
  flexShrink: '0',
});
