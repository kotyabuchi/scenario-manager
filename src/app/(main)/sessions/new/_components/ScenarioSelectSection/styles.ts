import { css, cva } from '@/styled-system/css';

export const scenarioSectionHeader = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '2',
});

export const scenarioSectionNote = css({
  fontSize: 'xs',
  color: 'text.secondary',
});

export const scenarioSectionEmpty = css({
  display: 'flex',
  justifyContent: 'center',
  p: '4',
  bg: 'bg.sunken',
  rounded: '2xl-plus',
  borderWidth: 'thin',
  borderStyle: 'dashed',
  borderColor: 'border.subtle',
});

export const scenarioCard = css({
  display: 'grid',
  gridTemplateColumns: {
    base: 'auto minmax(0, 1fr)',
    sm: 'auto minmax(0, 1fr) auto',
  },
  alignItems: 'center',
  gap: { base: '2', sm: '4' },
  p: '3',
  bg: 'bg.sunken',
  rounded: '2xl-plus',
});

export const scenarioCard_thumbnail = css({
  position: 'relative',
  display: 'grid',
  placeItems: 'center',
  w: '16',
  aspectRatio: 'square',
  rounded: '2xl',
  overflow: 'hidden',
  bg: 'bg.muted',
  color: 'text.secondary',
  fontSize: 'xl',
  borderWidth: 'thin',
  borderStyle: 'solid',
  borderColor: 'bg.card',
});

export const scenarioCard_image = css({
  objectFit: 'cover',
});

export const scenarioCard_content = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1',
  minW: '0',
});

export const scenarioCard_system = css({
  fontSize: 'xs',
  color: 'text.secondary',
  overflowWrap: 'anywhere',
});

export const scenarioCard_title = css({
  fontSize: 'md',
  fontWeight: 'bold',
  color: 'text.title',
  overflowWrap: 'anywhere',
});

export const scenarioCard_meta = css({
  fontSize: 'supporting',
  color: 'text.body',
});

export const scenarioCard_actions = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: '1',
  gridColumn: { base: '1 / -1', sm: 'auto' },
});

// シナリオ検索モーダル
export const modalBody = css({
  display: 'flex',
  flexDirection: 'column',
});

export const searchPanel = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '3',
  mx: '-6',
  mt: '-6',
  px: '6',
  py: '4',
  borderBottomWidth: 'hairline',
  borderBottomStyle: 'solid',
  borderBottomColor: 'border.subtle',
});

export const searchPanel_idRow = css({
  display: 'flex',
  flexDirection: { base: 'column', md: 'row' },
  alignItems: { base: 'stretch', md: 'center' },
  gap: '2',
});

export const searchArea = css({
  display: 'flex',
  flexDirection: { base: 'column', md: 'row' },
  gap: '3',
});

export const searchArea_idInput = css({
  w: 'full',
});

export const searchArea_input = css({
  flex: '1',
  minW: '0',
});

export const clearButton = css({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  w: '6',
  h: '6',
  rounded: 'sm',
  color: 'text.secondary',
  bg: 'transparent',
  border: 'none',
  cursor: 'pointer',
  _hover: {
    bg: 'gray.100',
    color: 'text.title',
  },
  _focusVisible: {
    outline: 'focusRing',
  },
  _disabled: {
    opacity: 'disabled',
    cursor: 'not-allowed',
    bg: 'transparent',
  },
});

export const searchArea_select = css({
  w: { base: 'full', md: '50' },
  flexShrink: '0',
});

export const filterRow = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '2',
});

export const filterLabel = css({
  fontSize: 'sm',
  fontWeight: 'bold',
  color: 'text.secondary',
  whiteSpace: 'nowrap',
});

export const filterChips = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '2',
});

export const filterChip = cva({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '1.5',
    px: '3',
    py: '1.5',
    borderRadius: 'full',
    fontSize: 'sm',
    bg: 'bg.card',
    color: 'text.secondary',
    borderWidth: 'hairline',
    borderStyle: 'solid',
    borderColor: 'border.subtle',
    cursor: 'pointer',
    transitionProperty: 'common',
    transitionDuration: 'fast',
    _hover: {
      bg: 'gray.50',
    },
    _focusVisible: {
      outline: 'focusRing',
    },
    _disabled: {
      opacity: 'disabled',
      cursor: 'not-allowed',
    },
    '& [data-filter-check]': {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      maxW: '0',
      // biome-ignore lint/plugin: 未選択の絞り込みチップではチェック印を幅ゼロに畳んで隠す。
      opacity: '[0]',
      mr: '-1.5',
      overflow: 'hidden',
      transitionProperty: '[max-width, opacity, margin]',
      transitionDuration: 'fast',
    },
  },
  variants: {
    selected: {
      true: {
        bg: 'primary.subtle',
        color: 'primary.text',
        borderColor: 'primary.default',
        _hover: {
          bg: 'primary.subtle',
        },
        '& [data-filter-check]': {
          maxW: '4',
          // biome-ignore lint/plugin: 選択時はチェック印の幅を広げながら完全に表示する。
          opacity: '[1]',
          mr: '0',
        },
      },
    },
  },
  defaultVariants: {
    selected: false,
  },
});

export const scenarioList = css({
  display: 'flex',
  flexDirection: 'column',
  maxH: '105',
  overflowY: 'auto',
  mx: '-6',
  bg: 'bg.card',
});

export const scenarioList_empty = css({
  textAlign: 'center',
  color: 'text.secondary',
  px: '6',
  py: '8',
  fontSize: 'md',
});

export const scenarioList_item = cva({
  base: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '3',
    px: '6',
    py: '4',
    cursor: 'pointer',
    bg: 'transparent',
    border: 'none',
    borderBottomWidth: 'hairline',
    borderBottomStyle: 'solid',
    borderBottomColor: 'border.subtle',
    w: 'full',
    textAlign: 'left',
    transitionProperty: 'common',
    transitionDuration: 'fast',
    _hover: {
      bg: 'gray.50',
    },
    _focusVisible: {
      outline: 'focusRing',
    },
    _disabled: {
      opacity: 'disabled',
      cursor: 'not-allowed',
    },
  },
  variants: {
    selected: {
      true: {
        bg: 'primary.subtle',
        _hover: {
          bg: 'primary.subtle',
        },
      },
    },
  },
  defaultVariants: {
    selected: false,
  },
});

export const scenarioList_itemContent = css({
  flex: '1',
  minW: '0',
});

export const scenarioList_itemHeader = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
  mb: '1',
  minW: '0',
});

export const scenarioList_itemName = css({
  fontSize: 'md',
  fontWeight: 'bold',
  color: 'text.title',
  lineClamp: '1',
});

export const scenarioList_itemSystem = css({
  fontSize: 'xs',
  color: 'text.secondary',
  bg: 'gray.100',
  px: '1.5',
  py: '0.5',
  rounded: 'sm',
  display: 'inline-block',
  flexShrink: '0',
});

export const scenarioList_itemMeta = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '3',
  mt: '1',
});

export const scenarioList_itemMetaItem = css({
  display: 'flex',
  alignItems: 'center',
  gap: '1',
  fontSize: 'sm',
  color: 'text.secondary',
});

export const scenarioList_itemActions = css({
  display: 'flex',
  alignItems: 'center',
  gap: '3',
  flexShrink: '0',
});

export const scenarioList_itemCheckIcon = cva({
  base: {
    color: 'text.secondary',
    transitionProperty: 'common',
    transitionDuration: 'fast',
  },
  variants: {
    selected: {
      true: {
        color: 'primary.default',
      },
    },
  },
  defaultVariants: {
    selected: false,
  },
});

export const footer = css({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: '2',
});
