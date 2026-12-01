import { css } from '@/styled-system/css';

// ========================================
// Layout (共通)
// ========================================

export const bodyStyle = css({
  minH: '[100vh]',
  fontFamily: 'body',
});

// ========================================
// ランディングページ - Pencilデザイン準拠
// ========================================

// ページ全体
export const page = css({
  display: 'flex',
  flexDirection: 'column',
  minHeight: '[100dvh]',
  bg: 'white',
});

// ========================================
// Hero Section
// ========================================
export const heroSection = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '8',
  px: '6',
  pt: '16',
  pb: '12',
  md: {
    px: '20',
    pt: '30',
    pb: '20',
    minHeight: '150',
  },
});

export const heroContent = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '6',
  maxWidth: 'contentWidth.standard',
  width: 'full',
});

export const heroLogo = css({
  display: 'flex',
  alignItems: 'center',
  gap: '3',
});

export const heroLogoIcon = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '12',
  height: '12',
  borderRadius: 'xl',
  bg: 'primary.100',
});

export const heroLogoText = css({
  fontSize: '2xl',
  fontWeight: 'bold',
  color: 'primary.default',
  md: {
    fontSize: '3xl',
  },
});

export const heroCatch = css({
  fontSize: '3xl',
  fontWeight: 'bold',
  color: 'gray.800',
  textAlign: 'center',
  md: {
    fontSize: '5xl',
  },
});

export const heroSub = css({
  fontSize: 'lg',
  fontWeight: 'normal',
  color: 'gray.500',
  textAlign: 'center',
});

export const heroCTA = css({
  display: 'flex',
  alignItems: 'center',
  gap: '4',
  flexWrap: 'wrap',
  justifyContent: 'center',
});

// ========================================
// Features Section
// ========================================
export const featuresSection = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '8',
  py: '12',
  overflow: 'hidden',
  md: {
    gap: '12',
    py: '20',
  },
});

export const featuresTitle = css({
  fontSize: '2xl',
  fontWeight: 'bold',
  color: 'gray.800',
  md: {
    fontSize: '3xl',
  },
});

export const featuresGrid = css({
  display: 'flex',
  gap: '6',
  overflowX: 'auto',
  maxWidth: 'full',
  px: '6',
  pb: '2',
  // Hide scrollbar but keep functionality
  // biome-ignore lint/plugin: 横スクロールバーを隠す none が Panda の scrollbarWidth の型にない
  scrollbarWidth: '[none]',
  '&::-webkit-scrollbar': {
    display: 'none',
  },
});

export const featureCard = css({
  display: 'flex',
  flexDirection: 'column',
  flexShrink: 0,
  gap: '4',
  width: '60',
  padding: '4',
  bg: 'white',
  md: {
    width: '70',
    padding: '6',
  },
});

// Feature icon variants (with background colors)
export const featureIcon_search = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '12',
  height: '12',
  borderRadius: 'xl',
  bg: 'primary.50',
});

export const featureIcon_calendar = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '12',
  height: '12',
  borderRadius: 'xl',
  bg: 'indigo.50',
});

export const featureIcon_star = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '12',
  height: '12',
  borderRadius: 'xl',
  bg: 'orange.100',
});

export const featureIcon_shield = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '12',
  height: '12',
  borderRadius: 'xl',
  bg: 'red.100',
});

// Icon colors
export const iconColor_primary = css({
  color: 'primary.default',
});

export const iconColor_indigo = css({
  color: 'indigo.500',
});

export const iconColor_orange = css({
  color: 'orange.500',
});

export const iconColor_red = css({
  color: 'red.500',
});

export const featureTitle = css({
  fontSize: 'lg',
  fontWeight: 'semibold',
  color: 'gray.800',
});

export const featureDesc = css({
  fontSize: 'sm',
  fontWeight: 'normal',
  color: 'gray.500',
  whiteSpace: 'pre-line',
});

// ========================================
// How to Use Section
// ========================================
export const howtoSection = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '8',
  px: '6',
  py: '12',
  bg: 'gray.50',
  md: {
    gap: '12',
    px: '30',
    py: '20',
  },
});

export const howtoTitle = css({
  fontSize: '2xl',
  fontWeight: 'bold',
  color: 'gray.800',
  md: {
    fontSize: '3xl',
  },
});

export const howtoSteps = css({
  display: 'flex',
  gap: '12',
  justifyContent: 'center',
  // Stack vertically on smaller screens
  flexDirection: 'column',
  alignItems: 'center',
  md: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
});

export const stepCard = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '4',
  width: '70',
});

export const stepNum = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '12',
  height: '12',
  borderRadius: 'full',
  bg: 'primary.default',
});

export const stepNumText = css({
  fontSize: 'xl',
  fontWeight: 'bold',
  color: 'white',
});

export const stepTitle = css({
  fontSize: 'lg',
  fontWeight: 'semibold',
  color: 'gray.800',
});

export const stepDesc = css({
  fontSize: 'sm',
  fontWeight: 'normal',
  color: 'gray.500',
  textAlign: 'center',
  whiteSpace: 'pre-line',
});

// ========================================
// Systems Section
// ========================================
export const systemsSection = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '6',
  px: '6',
  py: '12',
  md: {
    gap: '8',
    px: '30',
    py: '20',
  },
});

export const systemsTitle = css({
  fontSize: '2xl',
  fontWeight: 'bold',
  color: 'gray.800',
  md: {
    fontSize: '3xl',
  },
});

export const systemsSub = css({
  fontSize: 'md',
  fontWeight: 'normal',
  color: 'gray.500',
  textAlign: 'center',
});

export const systemsGrid = css({
  display: 'flex',
  justifyContent: 'center',
  gap: '4',
  flexWrap: 'wrap',
});

// System badge variants (with colors)
export const systemBadge_coc = css({
  display: 'flex',
  alignItems: 'center',
  py: '2',
  px: '4',
  borderRadius: 'xl',
  fontSize: 'sm',
  fontWeight: 'medium',
  bg: 'green.50',
  color: 'green.700',
});

export const systemBadge_sw = css({
  display: 'flex',
  alignItems: 'center',
  py: '2',
  px: '4',
  borderRadius: 'xl',
  fontSize: 'sm',
  fontWeight: 'medium',
  bg: 'blue.50',
  color: 'blue.800',
});

export const systemBadge_insane = css({
  display: 'flex',
  alignItems: 'center',
  py: '2',
  px: '4',
  borderRadius: 'xl',
  fontSize: 'sm',
  fontWeight: 'medium',
  bg: 'purple.100',
  color: 'purple.600',
});

export const systemBadge_shinobigami = css({
  display: 'flex',
  alignItems: 'center',
  py: '2',
  px: '4',
  borderRadius: 'xl',
  fontSize: 'sm',
  fontWeight: 'medium',
  bg: 'pink.50',
  color: 'pink.700',
});

export const systemBadge_emochloa = css({
  display: 'flex',
  alignItems: 'center',
  py: '2',
  px: '4',
  borderRadius: 'xl',
  fontSize: 'sm',
  fontWeight: 'medium',
  bg: 'orange.100',
  color: 'orange.800',
});

// ========================================
// CTA Section
// ========================================
export const ctaSection = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '6',
  px: '6',
  py: '12',
  bg: 'primary.default',
  '& button:focus-visible': {
    outlineColor: 'primary.textOnPrimary',
  },
  md: {
    px: '30',
    py: '20',
  },
});

export const ctaTitle = css({
  fontSize: '2xl',
  fontWeight: 'bold',
  color: 'white',
  md: {
    fontSize: '3xl',
  },
});

export const ctaSub = css({
  fontSize: 'md',
  fontWeight: 'normal',
  color: 'primary.100',
});

export const aboutLink = css({
  color: 'primary.textOnPrimary',
  fontSize: 'sm',
  textDecoration: 'underline',
  textUnderlineOffset: 'var(--spacing-1)',
  _focusVisible: {
    outlineWidth: 'thin',
    outlineStyle: 'solid',
    outlineColor: 'primary.textOnPrimary',
    outlineOffset: '0.5',
  },
});
