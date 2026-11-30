import { css, cva, cx } from '@/styled-system/css';

const trigger = cva({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '2',
    bg: 'bg.sunken',
    borderRadius: 'xl',
    fontSize: 'xs',
    color: 'text.body',
    cursor: 'pointer',
    transitionDuration: 'fast',
    _focusVisible: { outline: 'focusRing', outlineOffset: '0.5' },
  },
  variants: {
    appearance: {
      outlined: {
        height: '9',
        px: '3.5',
        borderWidth: 'hairline',
        borderStyle: 'solid',
        borderColor: 'transparent',
        transitionProperty: '[background-color, border-color]',
        transitionTimingFunction: 'default',
        _hover: { bg: 'card.bg', borderColor: 'border.paper' },
      },
      simple: {
        minH: '9',
        px: '2.5',
        whiteSpace: 'nowrap',
        transitionProperty: '[background-color]',
        _hover: { bg: 'card.bg' },
      },
    },
  },
});

export const triggerClassName = (appearance: 'outlined' | 'simple') =>
  cx('group', trigger({ appearance }));

export const triggerBadge = css({
  minW: '4.5',
  px: '1.5',
  py: '0.5',
  borderRadius: 'lg',
  bg: 'primary.default',
  color: 'primary.textOnPrimary',
  fontSize: 'xs',
  fontWeight: 'semibold',
  textAlign: 'center',
});

export const srOnly = css({ srOnly: true });
