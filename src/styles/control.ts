/** Button と入力欄で共有する高さと角丸の段。 */
export const controlSizes = {
  xs: { h: 'control.xs', borderRadius: 'control.xs' },
  sm: { h: 'control.sm', borderRadius: 'control.sm' },
  md: { h: 'control.md', borderRadius: 'control.md' },
  lg: { h: 'control.lg', borderRadius: 'control.lg' },
} as const;

/** フォームの入力欄を、操作ボタンとは別にそろえる段。 */
export const fieldSizes = {
  ...controlSizes,
  form: { h: 'formField', borderRadius: 'control.md' },
} as const;

export const segmentSizes = {
  xs: { borderRadius: 'segment.xs' },
  sm: { borderRadius: 'segment.sm' },
  md: { borderRadius: 'segment.md' },
  lg: { borderRadius: 'segment.lg' },
} as const;

export const fieldBorder = {
  borderWidth: 'hairline',
  borderStyle: 'solid',
  borderColor: 'transparent',
} as const;

export const fieldSurface = { ...fieldBorder, bg: 'bg.sunken' } as const;

// 線は変えずにリングだけで示す（濃い線とリングを重ねると 2色の 3px の帯になり太く見える）
export const fieldFocus = {
  bg: 'bg.cardHover',
  outline: 'focusRing',
  _invalid: { borderColor: 'border.error' },
} as const;

export const fieldFocusStyles = {
  ring: {},
  field: { ...fieldSurface, _focus: fieldFocus },
} as const;

export const fieldGroupFocusStyles = {
  ring: {},
  field: { ...fieldSurface, _focusWithin: fieldFocus },
} as const;
