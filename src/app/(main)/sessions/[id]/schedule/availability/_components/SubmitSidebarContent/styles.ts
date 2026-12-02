import { css } from '@/styled-system/css';

export const sidebar = css({
  display: 'grid',
  gap: '3',
});

export const memberList = css({
  display: 'grid',
  gap: '4',
});

export const member = css({
  display: 'grid',
  gap: '2',
});

export const divider = css({
  borderColor: 'border.subtle',
  mb: '2',
});

export const memberHeader = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2.5',
});

export const memberName = css({
  flex: '1',
  minW: '0',
  overflowWrap: 'anywhere',
  fontSize: 'sm',
  fontWeight: 'semibold',
  color: 'text.title',
});

export const memberRoles = css({
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'end',
  gap: '1',
});

export const chips = css({
  border: 'none',
  m: '0',
  p: '0',
  minW: '0',
  display: 'flex',
  flexWrap: 'wrap',
  gap: '1.5',
});

export const timeChip = css({
  fontVariantNumeric: 'tabular-nums',
});

export const message = css({
  fontSize: 'sm',
  color: 'text.secondary',
});

export const error = css({
  fontSize: 'sm',
  color: 'text.error',
});
