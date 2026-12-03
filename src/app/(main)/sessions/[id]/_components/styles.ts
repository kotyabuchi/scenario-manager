import { css, cva, cx } from '@/styled-system/css';
import { systemTint } from '@/styles/systemColor';

// 参加申請
export const participationForm = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '4.5',
});

export const participationSummary = css({
  display: 'flex',
  alignItems: 'center',
  gap: '3.5',
  p: '2.5',
  bg: 'bg.sunken',
  borderRadius: '2xl-plus',
});

const participationSummary_swatchBase = css({
  w: '14',
  h: '14',
  flexShrink: '0',
  borderRadius: 'xl-plus',
  borderStyle: 'solid',
  borderWidth: 'thin',
  borderColor: 'bg.card',
});

export const participationSummary_swatch = cx(
  participationSummary_swatchBase,
  systemTint,
);

export const participationSummary_info = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5',
  minW: '0',
  overflowWrap: 'anywhere',
});

export const participationSummary_system = css({
  fontSize: 'xs',
  color: 'text.secondary',
});

export const participationSummary_title = css({
  fontSize: 'md',
  fontWeight: 'bold',
  color: 'text.title',
});

export const participationSummary_schedule = css({
  fontSize: 'sm',
  color: 'text.body',
});

export const participantTypeCards = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
});

export const participantTypeCard = css({
  display: 'flex',
  alignItems: 'center',
  gap: '3',
  px: '4',
  py: '3',
  bg: 'bg.card',
  borderStyle: 'solid',
  borderWidth: 'hairline',
  borderColor: 'border.subtle',
  borderRadius: '2xl',
  cursor: 'pointer',
  _hover: { bg: 'bg.sunken' },
  _focusVisibleWithin: { outline: 'focusRing', outlineOffset: '0.5' },
  '&:has(input:checked)': {
    bg: 'bg.sunken',
    borderColor: 'border.strong',
  },
});

export const participantTypeCard_radio = css({
  appearance: 'none',
  w: '5',
  h: '5',
  flexShrink: '0',
  borderRadius: 'full',
  borderStyle: 'solid',
  borderWidth: 'thin',
  borderColor: 'border.default',
  bg: 'bg.card',
  _checked: {
    borderWidth: 'thick',
    borderColor: 'border.strong',
  },
});

export const participantTypeCard_content = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5',
});

export const participantTypeCard_title = css({
  fontSize: 'md',
  fontWeight: 'semibold',
  color: 'text.title',
});

export const participantTypeCard_description = css({
  fontSize: 'sm',
  color: 'text.body',
});

export const optionalBadge = css({
  display: 'inline',
  ml: '1.5',
  fontSize: 'xs',
  color: 'text.secondary',
  fontWeight: 'normal',
});

export const charCount = cva({
  base: {
    display: 'flex',
    justifyContent: 'flex-end',
    fontSize: 'xs',
    color: 'text.secondary',
    mt: '1',
  },
  variants: {
    warning: {
      true: {
        color: 'error.default',
      },
    },
  },
});

// ========================================
// ダイアログ共通（Cancel/Complete/Withdraw 各ダイアログで使用）
// ========================================

export const dialog_form = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '5',
});

export const dialog_field = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
});

export const dialog_label = css({
  fontSize: 'sm',
  fontWeight: 'medium',
  color: 'text.secondary',
});

export const dialog_serverError = css({
  bg: 'error.subtle',
  color: 'error.text',
  p: '3',
  borderRadius: 'lg',
  fontSize: 'sm',
});

// 情報ボックス（キャンセルダイアログ用、薄赤背景）
export const dialog_infoBox = css({
  display: 'flex',
  gap: '3',
  p: '4',
  borderRadius: 'xl',
  bg: 'error.subtleHover',
});

export const dialog_targetName = css({
  fontSize: 'sm',
  color: 'text.body',
  '& strong': {
    fontWeight: 'semibold',
  },
});

export const dialog_infoBox_icon = css({
  color: 'error.default',
  flexShrink: '0',
  mt: '0.5',
});

export const dialog_infoBox_content = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1',
});

export const dialog_infoBox_title = css({
  fontSize: 'sm',
  fontWeight: 'bold',
  color: 'error.textDark',
});

export const dialog_infoBox_description = css({
  fontSize: 'sm',
  color: 'error.text',
  lineHeight: 'relaxed',
});

// 警告ボックス（辞退ダイアログ用、極薄赤背景）
export const dialog_warningBox = css({
  display: 'flex',
  alignItems: 'flex-start',
  gap: '2.5',
  px: '3.5',
  py: '3',
  borderRadius: '2xl',
  bg: 'bg.error',
  color: 'error.textDark',
  fontSize: 'sm',
  lineHeight: 'relaxed',
});

export const dialog_warningBox_icon = css({
  flexShrink: '0',
  mt: '0.5',
});

export const dialog_warningBox_content = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1',
});

export const dialog_warningBox_description = css({
  color: 'text.body',
});

export const dialog_requiredBadge = css({
  fontSize: 'xs',
  color: 'error.textDark',
  fontWeight: 'medium',
  ml: '2',
});

// ========================================
// 完了ダイアログ: シナリオ情報カード
// ========================================

export const dialog_scenarioCard = css({
  display: 'flex',
  gap: '4',
  p: '5',
  bg: 'bg.input',
  borderRadius: 'xl',
});

export const dialog_scenarioCard_thumbnail = css({
  w: '16',
  h: '16',
  borderRadius: 'lg',
  bg: 'primary.subtle',
  flexShrink: '0',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: 'primary.default',
});

export const dialog_scenarioCard_info = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1',
  minW: '0',
});

export const dialog_scenarioCard_system = css({
  fontSize: 'xs',
  color: 'primary.default',
  textTransform: 'uppercase',
  letterSpacing: 'wider',
  fontWeight: 'medium',
});

export const dialog_scenarioCard_title = css({
  fontSize: 'lg',
  fontWeight: 'bold',
  color: 'text.title',
});

export const dialog_scenarioCard_date = css({
  display: 'flex',
  alignItems: 'center',
  gap: '1',
  fontSize: 'sm',
  color: 'text.secondary',
});

// ========================================
// 完了ダイアログ: チェックリスト
// ========================================

export const dialog_checklist = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '3',
});

export const dialog_checklist_label = css({
  fontSize: 'sm',
  fontWeight: 'bold',
  color: 'text.title',
});

export const dialog_checklist_item = css({
  display: 'flex',
  alignItems: 'center',
  gap: '3',
  p: '3',
  borderRadius: 'lg',
});

export const dialog_checklist_checkbox = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  w: '5',
  h: '5',
  borderRadius: 'sm',
  bg: 'primary.default',
  color: 'white',
  flexShrink: '0',
});

export const dialog_checklist_itemText = css({
  fontSize: 'sm',
  color: 'text.body',
});

// ========================================
// 完了ダイアログ: サクセス画面
// ========================================

export const dialog_success_container = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  textAlign: 'center',
  py: '6',
  gap: '6',
});

export const dialog_success_iconCircle = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  w: '20',
  h: '20',
  borderRadius: 'full',
  bg: 'primary.default',
  color: 'white',
  shadow: 'md',
});

export const dialog_success_title = css({
  fontSize: '2xl',
  fontWeight: 'bold',
  color: 'text.title',
});

export const dialog_success_description = css({
  fontSize: 'sm',
  color: 'text.secondary',
  lineHeight: 'relaxed',
});

export const dialog_success_actions = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '3',
  w: 'full',
});
