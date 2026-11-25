import { css, cva, cx } from '@/styled-system/css';
import { pageSurface } from '@/styles/sectionSurface';

export const pageContainer = css({
  bg: { base: 'card.bg', md: 'bg.page' },
  minH: '[100vh]',
});

export const pageLayout = css({
  display: 'flex',
  flexDirection: 'column',
  w: 'full',
  maxW: '[1440px]',
  mx: 'auto',
  p: { base: '4', md: '8' },
});

export const pagePanel = cx(
  pageSurface,
  css({
    display: 'flex',
    flexDirection: 'column',
    gap: '4',
    minW: '0',
  }),
);

export const tabBar = css({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  minW: '0',
});

export const tabContainer = css({
  display: 'flex',
  maxW: 'full',
  bg: 'tab.bg',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.paper',
  borderRadius: 'md',
  p: '1',
  shadow: 'input.default',
});

export const tabButton = cva({
  base: {
    border: 'none',
    borderRadius: 'md',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    lineHeight: '[1]',
    fontSize: '[14px]',
    fontFamily: 'body',
    px: { base: '2', md: '4' },
    h: '9',
    cursor: 'pointer',
    transitionProperty: 'common',
    transitionDuration: 'fast',
    _disabled: {
      opacity: '[0.5]',
      cursor: 'not-allowed',
    },
  },
  variants: {
    active: {
      true: {
        bg: 'primary.default',
        color: 'primary.textOnPrimary',
        fontWeight: 'semibold',
        shadow: '[none]',
        _hover: {
          bg: 'primary.default',
          color: 'primary.textOnPrimary',
        },
      },
      false: {
        bg: 'transparent',
        color: 'text.secondary',
        fontWeight: 'normal',
        shadow: '[none]',
        _hover: {
          bg: 'primary.subtleHover',
          color: 'primary.default',
        },
      },
    },
  },
});

export const emptyState = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  flex: '[1]',
  minH: '[400px]',
  gap: '4',
});

export const emptyState_title = css({
  fontSize: '[16px]',
  color: 'gray.500',
});
