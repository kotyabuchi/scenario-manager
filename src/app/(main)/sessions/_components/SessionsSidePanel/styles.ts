import { css, cx } from '@/styled-system/css';
import { hatchSelected } from '@/styles/interaction';

export const stack = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '5',
});

export const section = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '3',
});

export const groups = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1',
  listStyle: 'none',
});

const row = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
  minH: '11',
  px: '3',
  py: '2',
  borderRadius: 'xl',
  fontSize: 'sm',
  textAlign: 'start',
  color: 'text.body',
  _hover: { bg: 'bg.hover' },
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
});

export const groupButton = cx(
  'group',
  row,
  css({
    justifyContent: 'space-between',
    w: 'full',
    cursor: 'pointer',
    '&[aria-pressed="true"]': {
      bg: 'bg.card',
      color: 'text.title',
      fontWeight: 'semibold',
    },
  }),
);

export const selectedGroupButton = cx(groupButton, hatchSelected);

export const count = css({
  fontSize: 'xs',
  color: 'text.secondary',
  fontVariantNumeric: 'tabular-nums',
});

export const historyLink = cx(
  'group',
  row,
  css({
    bg: 'bg.card',
    fontWeight: 'semibold',
  }),
);

export const historyArrow = css({ marginInlineStart: 'auto' });

export const countdownCard = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1',
});

export const countdown = css({
  fontSize: 'sm',
  color: 'primary.text',
});

export const days = css({
  fontSize: '3xl',
  fontWeight: 'bold',
  fontVariantNumeric: 'tabular-nums',
});

export const date = css({
  color: 'text.secondary',
  fontSize: 'sm',
});

export const sessionLink = css({
  alignSelf: 'flex-start',
  borderRadius: 'md',
  color: 'text.title',
  fontSize: 'sm',
  fontWeight: 'semibold',
  overflowWrap: 'anywhere',
  textDecoration: 'underline',
  textUnderlineOffset: 'var(--spacing-1)',
  _hover: { color: 'primary.text' },
  _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
});

export const notice = css({
  color: 'text.secondary',
  fontSize: 'sm',
});

export const storyFrame = css({ maxW: 'sidePanelWidth', mx: 'auto' });
