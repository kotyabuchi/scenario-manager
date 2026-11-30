import { css } from '@/styled-system/css';

export const badge = (size: 'sm' | 'md') =>
  css({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'semibold',
    color: 'white',
    borderBottomRightRadius: 'lg',
    ...(size === 'sm'
      ? {
          fontSize: 'labelSmall',
          py: '1',
          px: '2',
        }
      : {
          fontSize: 'labelSmall',
          py: '1.5',
          px: '3',
        }),
  });
