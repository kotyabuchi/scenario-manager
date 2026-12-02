import { css, cva, cx } from '@/styled-system/css';

export const card_container = cx(
  'group',
  css({
    position: 'relative',
    minW: '0',
    // 中の並びをカード自身の幅で切り替えるため、カードをコンテナにする
    containerType: 'inline-size',
    py: '3',
    ps: '3',
    pe: '5',
    color: 'text.body',
    _focusVisibleWithin: { outline: 'focusRing', outlineOffset: '0.5' },
    '&:has(a[aria-current="page"])': {
      bg: 'primary.subtleHover',
      borderColor: 'border.focus',
      _hover: { bg: 'primary.subtleHover', borderColor: 'border.focus' },
    },
  }),
);

// 日付・本文・右の列（状態とアクション）を横一列に並べる。
// カードが狭いときは右の列を本文の下へ回す
export const card_layout = css({
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr) auto',
  gridTemplateAreas: '"date body aside"',
  alignItems: 'center',
  columnGap: '4',
  rowGap: '2',
  '@container (max-width: 360px)': {
    gridTemplateColumns: 'auto minmax(0, 1fr)',
    gridTemplateAreas: '"date body" "date aside"',
  },
});

export const card_date = cva({
  base: {
    gridArea: 'date',
    alignSelf: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    w: '18',
    h: '18',
    borderRadius: '2xl-plus',
    fontSize: 'labelSmall',
    lineHeight: 'tight',
  },
  variants: {
    state: {
      skeleton: { overflow: 'hidden' },
      confirmed: { bg: 'bg.subtle' },
      next: { bg: 'primary.default', color: 'primary.textOnPrimary' },
      pending: {
        border: 'pending',
        color: 'text.secondary',
        fontSize: 'sm',
        fontWeight: 'semibold',
      },
    },
  },
});

export const card_dateParts = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '0.5',
});

export const card_dateDay = css({
  fontSize: '2xl',
  fontWeight: 'semibold',
  fontVariantNumeric: 'tabular-nums',
});

export const card_screenReaderOnly = css({ srOnly: true });

export const card_body = css({
  gridArea: 'body',
  display: 'flex',
  flexDirection: 'column',
  gap: '1.5',
  minW: '0',
});

export const card_system = css({
  color: 'text.secondary',
  fontSize: 'labelSmall',
  overflowWrap: 'anywhere',
});

export const card_title = css({
  color: 'text.title',
  fontSize: 'md',
  fontWeight: 'semibold',
  lineHeight: 'snug',
  overflowWrap: 'anywhere',
});

export const card_link = css({
  _after: {
    content: '""',
    position: 'absolute',
    inset: '0',
    borderRadius: '3xl',
  },
  _focusVisible: { outline: 'none' },
});

export const card_meta = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  columnGap: '2.5',
  rowGap: '1',
  color: 'text.secondary',
  fontSize: 'xs',
});

export const card_metaItem = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '1',
  '& svg': { flexShrink: '0' },
});

export const card_otherSchedules = css({
  color: 'text.secondary',
  fontSize: 'xs',
});

export const card_aside = css({
  gridArea: 'aside',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-end',
  gap: '2.5',
  '@container (max-width: 360px)': {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});

export const card_action = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '1',
  color: 'text.body',
  fontSize: 'sm',
  fontWeight: 'semibold',
});
