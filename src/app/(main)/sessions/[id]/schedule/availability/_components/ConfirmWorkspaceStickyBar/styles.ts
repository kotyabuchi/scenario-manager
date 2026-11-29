import { css, cva } from '@/styled-system/css';

export const stickySummaryRow = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '3',
});

export const stickySummaryText = css({
  fontSize: 'xs',
  color: 'text.secondary',
  display: 'grid',
  gap: '0.5',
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
    borderWidth: 'hairline',
    borderStyle: 'solid',
  },
  variants: {
    status: {
      neutral: {
        bg: 'bg.sunken',
        color: 'badge.neutralText',
        border: 'soft',
      },
      warning: {
        bg: 'warning.subtle',
        color: 'warning.text',
        borderColor: 'warning.default',
      },
    },
  },
  defaultVariants: {
    status: 'neutral',
  },
});
